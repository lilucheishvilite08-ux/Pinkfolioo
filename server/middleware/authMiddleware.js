import jwt from "jsonwebtoken";

function authMiddleware(req, res, next) {
  try {
    // Get the token from the request headers
    const authHeader = req.headers.authorization;

    // Check whether a token was provided
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Access denied. No token provided.",
      });
    }

    // Extract the actual token
    const token = authHeader.split(" ")[1];

    // Verify the token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach the user's ID to the request
    req.userId = decoded.userId;

    // Allow the request to continue
    next();
  } catch (error) {
    console.error("ARTWORK UPLOAD ERROR:", error);
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token.",
    });
  }
}

export default authMiddleware;
