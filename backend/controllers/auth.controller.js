import jwt from "jsonwebtoken";
import User from "../models/user.model.js";
import sendToken, { getCookieOptions } from "../utils/jwtToken.js";
import catchAsync from "../utils/catchAsync.js";
import ErrorHandler from "../utils/errorHandler.js";
import config from "../config/config.js";
import redisClient from "../config/redis.js";


// Register user
export const register = catchAsync(async (req, res, next) => {
  const { name, email, password } = req.body;
  console.log("📝 Registration Attempt:", name, email);

  if (!name || !email || !password) {
    return next(new ErrorHandler("Please provide all fields", 400));
  }

  const emailExists = await User.findOne({ email });
  if (emailExists) {
    return next(new ErrorHandler("User email already exists!", 400));
  }

  const user = await User.create({ name, email, password });

  // Clear cache for safety (though user is new, good practice)
  await redisClient.del(`user:${user._id}`);

  sendToken(user, 201, res, "User created successfully");
});

// Login user
export const login = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;
  console.log("🔑 Login Attempt:", email);

  if (!email || !password) {
    return next(new ErrorHandler("Please provide email and password", 400));
  }

  const user = await User.findOne({ email }).select("+password");

  if (!user) {
    console.log("❌ Login failed: User not found in database.");
    return next(new ErrorHandler("Invalid credentials", 401));
  }

  const isPasswordMatched = await user.comparePassword(password);
  if (!isPasswordMatched) {
    console.log("❌ Login failed: Password does not match.");
    return next(new ErrorHandler("Invalid credentials", 401));
  }

  console.log("✅ Login successful: User authenticated.");

  // Clear existing cache on login
  await redisClient.del(`user:${user._id}`);

  sendToken(user, 200, res);
});

// Refresh access token
export const refresh = catchAsync(async (req, res, next) => {
  const { refreshToken } = req.cookies;

  if (!refreshToken) {
    return next(new ErrorHandler("Refresh token missing", 401));
  }

  let decoded;
  try {
    decoded = jwt.verify(refreshToken, config.JWT_REFRESH_SECRET);
  } catch (err) {
    return next(new ErrorHandler("Invalid or expired refresh token", 401));
  }

  const user = await User.findById(decoded.id);
  if (!user) {
    return next(new ErrorHandler("User not found", 401));
  }

  const accessToken = user.getAccessToken();

  res.cookie("accessToken", accessToken, getCookieOptions('access'))
    .status(200)
    .json({
      success: true,
      message: "Access token refreshed",
      accessToken,
    });
});

// Get logged-in user profile
export const getUser = catchAsync(async (req, res, next) => {
  const cacheKey = `user:${req.user._id}`;
  console.log(cacheKey);

  // 1. Check Redis Cache
  const cachedUser = await redisClient.get(cacheKey);

  if (cachedUser) {
    console.log("🚀 Cache hit");
    return res.status(200).json({
      success: true,
      data: JSON.parse(cachedUser),
    });
  }

  // 2. Cache miss - Fetch from MongoDB
  console.log("⚡ Cache miss");
  const user = await User.findById(req.user._id).select("-password -__v");
  if (!user) {
    return next(new ErrorHandler("User not found", 404));
  }

  // 3. Store in Redis (60 seconds expiry)
  await redisClient.setEx(cacheKey, 60, JSON.stringify(user));

  res.status(200).json({
    success: true,
    data: user,
  });
});

// Logout user
export const logout = catchAsync(async (req, res, next) => {
  const options = {
    expires: new Date(0),
    httpOnly: true,
    sameSite: config.NODE_ENV === "production" ? "none" : "lax",
    secure: config.NODE_ENV === "production",
  };

  res.cookie("accessToken", "", options)
    .cookie("refreshToken", "", options)
    .status(200)
    .json({ success: true, message: "Logged out successfully" });
});

// Delete a resume by ID
export const deleteResume = catchAsync(async (req, res, next) => {
  const userId = req.user._id;
  const { resumeId } = req.params;

  const user = await User.findById(userId);
  if (!user) {
    return next(new ErrorHandler("User not found", 404));
  }

  const initialLength = user.resumes.length;
  user.resumes = user.resumes.filter(r => r._id.toString() !== resumeId);

  if (user.resumes.length === initialLength) {
    return next(new ErrorHandler("Resume not found", 404));
  }

  await user.save();

  // Invalidate cache
  await redisClient.del(`user:${userId}`);

  res.status(200).json({
    success: true,
    message: "Resume deleted successfully",
    resumes: user.resumes,
  });
});
