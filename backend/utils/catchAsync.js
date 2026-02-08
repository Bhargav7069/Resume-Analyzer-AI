/**
 * Wrapper to catch asynchronous errors in express routes/controllers
 * and pass them to the global error handler middleware.
 */
const catchAsync = (fn) => (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
};

export default catchAsync;
