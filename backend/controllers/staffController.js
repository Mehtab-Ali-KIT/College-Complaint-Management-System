const User = require("../models/User");
const Assignment = require("../models/Assignment");
const Complaint = require("../models/Complaint");
const bcrypt = require("bcryptjs");

// GET ALL STAFF
const getAllStaff = async (req, res) => {
    try {
        const staff = await User.find({
            role: "staff"
        }).select("-password");

        res.status(200).json({
            success: true,
            staff
        });

    } catch (error) {
        console.error("GET STAFF ERROR:", error);

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};


// CREATE STAFF
const createStaff = async (req, res) => {
    try {
        const {
            name,
            email,
            password,
            phone
        } = req.body;

        // Check required fields
        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Name, email and password are required"
            });
        }

        // Check existing user
        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: "User with this email already exists"
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create staff
        const staff = await User.create({
            name,
            email,
            password: hashedPassword,
            role: "staff",
            phone: phone || ""
        });

        res.status(201).json({
            success: true,
            message: "Staff created successfully",
            staff: {
                id: staff._id,
                name: staff.name,
                email: staff.email,
                role: staff.role,
                phone: staff.phone
            }
        });

    } catch (error) {
        console.error("CREATE STAFF ERROR:", error);

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};


// UPDATE STAFF
const updateStaff = async (req, res) => {
    try {
        const { name, email, phone, password } = req.body;

        if (!name || !email) {
            return res.status(400).json({
                success: false,
                message: "Name and email are required"
            });
        }

        const staff = await User.findOne({
            _id: req.params.id,
            role: "staff"
        });

        if (!staff) {
            return res.status(404).json({
                success: false,
                message: "Staff member not found"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const duplicateUser = await User.findOne({
            email: normalizedEmail,
            _id: { $ne: staff._id }
        });

        if (duplicateUser) {
            return res.status(400).json({
                success: false,
                message: "Another user with this email already exists"
            });
        }

        staff.name = name.trim();
        staff.email = normalizedEmail;
        if (phone !== undefined) {
            staff.phone = phone.trim();
        }

        if (password && password.trim()) {
            staff.password = await bcrypt.hash(password.trim(), 10);
        }

        await staff.save();

        res.status(200).json({
            success: true,
            message: "Staff member updated successfully",
            staff: {
                _id: staff._id,
                id: staff._id,
                name: staff.name,
                email: staff.email,
                role: staff.role,
                phone: staff.phone
            }
        });
    } catch (error) {
        console.error("UPDATE STAFF ERROR:", error);

        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid staff ID"
            });
        }

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};


// DELETE STAFF
const deleteStaff = async (req, res) => {
    try {
        const staff = await User.findOne({
            _id: req.params.id,
            role: "staff"
        });

        if (!staff) {
            return res.status(404).json({
                success: false,
                message: "Staff member not found"
            });
        }

        // Revert complaints that were only in "Assigned" state back to "Pending" before removing assignments
        const assignments = await Assignment.find({ assignedTo: staff._id }).select("complaint");
        const complaintIds = assignments.map((a) => a.complaint).filter(Boolean);

        if (complaintIds.length > 0) {
            await Complaint.updateMany(
                { _id: { $in: complaintIds }, status: "Assigned" },
                { $set: { status: "Pending" } }
            );
            await Assignment.deleteMany({ assignedTo: staff._id });
        }

        await User.findByIdAndDelete(staff._id);

        res.status(200).json({
            success: true,
            message: "Staff member deleted successfully"
        });
    } catch (error) {
        console.error("DELETE STAFF ERROR:", error);

        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid staff ID"
            });
        }

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};


module.exports = {
    getAllStaff,
    createStaff,
    updateStaff,
    deleteStaff
};