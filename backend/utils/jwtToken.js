import config from '../config/config.js';

/**
 * Common configuration for cookies to ensure consistency
 */
export const getCookieOptions = (type = 'access') => {
    const isProd = config.NODE_ENV === "production";

    const options = {
        httpOnly: true,
        sameSite: isProd ? "none" : "lax",
        secure: isProd,
    };

    if (type === 'access') {
        options.expires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 1 day
    } else {
        options.expires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
    }

    return options;
};

/**
 * Send tokens via cookies and JSON response
 */
const sendToken = (user, statusCode, res, message = "User logged in successfully") => {
    const accessToken = user.getAccessToken();
    const refreshToken = user.getRefreshToken();

    res
        .status(statusCode)
        .cookie("accessToken", accessToken, getCookieOptions('access'))
        .cookie("refreshToken", refreshToken, getCookieOptions('refresh'))
        .json({
            success: true,
            message,
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                resumes: user.resumes
            },
            accessToken,
            refreshToken,
        });
};

export default sendToken;
