const express = require("express");

const {
    getAllStaff,
    createStaff,
    updateStaff,
    deleteStaff
} = require("../controllers/staffController");

const {
    protect,
    authorizeRoles
} = require("../middleware/authMiddleware");

const router = express.Router();


// Admin can view all staff
router.get(
    "/",
    protect,
    authorizeRoles("admin"),
    getAllStaff
);


// Admin can create staff
router.post(
    "/",
    protect,
    authorizeRoles("admin"),
    createStaff
);


// Admin can update staff
router.put(
    "/:id",
    protect,
    authorizeRoles("admin"),
    updateStaff
);


// Admin can delete staff
router.delete(
    "/:id",
    protect,
    authorizeRoles("admin"),
    deleteStaff
);


module.exports = router;