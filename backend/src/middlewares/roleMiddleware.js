/**
 * Middleware to restrict access based on user role(s).
 * Assumes the protect middleware has already run and attached user details to req.user.
 *
 * @param {...string} allowedRoles - The roles permitted to access the route
 * @returns {import('express').RequestHandler} Express middleware function
 */
export function restrictTo(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        error: {
          message: 'Not authorized, user context missing',
          status: 401,
        },
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        error: {
          message: 'Forbidden, you do not have permission to perform this action',
          status: 403,
        },
      });
    }

    next();
  };
}
