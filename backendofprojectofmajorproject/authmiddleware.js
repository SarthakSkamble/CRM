require("dotenv").config();
const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(403).json({ msg: "No token provided" });
    }

    const token = authHeader.split(" ")[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Save user ID and role for later
        req.user = {
            id: decoded.userid,
            role: decoded.role
        };

        next();
    } catch (err) {
        return res.status(403).json({ msg: "Invalid token" });
    }
};

module.exports = authMiddleware;
