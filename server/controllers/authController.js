const User = require('../models/User');
const jwt = require('jsonwebtoken');
const { ROLES, AUDIT_ACTIONS, AUDIT_RESOURCES } = require('../constants');
const { createAuditLog } = require('../utils/auditLogger');

// Generate JWT token
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d'
    });
};

// @desc    Register new user
// @route   POST /api/auth/register
// @access  Public

const register = async(req, res)=>{
    try{
        const { firstName, lastName, name, email, password } = req.body;
        const userExists = await User.findOne({ email});
        if (userExists){
            return res.status(400).json({
                success: false,
                message: 'User already exists'
            });
        }
        const user = await User.create({
            name,
            email,
            password,
            firstName,
            lastName,
            // anyone who creates a new account is by default a client 
            role: ROLES.CLIENT
        });

        await createAuditLog({
            req,
            action: AUDIT_ACTIONS.CREATE,
            resource: AUDIT_RESOURCES.USER,
            resourceId: user._id,
            details: {
                createdBy: req.user ? req.user._id : null,
                createdRole: user.role,
                email: user.email
            }
        });

        res.status(201).json({
            success: true,
            data:{
                _id: user._id,
                name: user.name,
                email:user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                role: user.role,
                token:generateToken(user._id)
            }
        });
    }catch(error){
        res.status(400).json({
            success: false,
            message:error.message
        });
    }
};


// @desc    Login user
// @route   POST /api/auth/login
// @access  Public



const login = async (req,res)=>{
    try{
        const {email, password}=req.body;

        //check if user exist and get password
        const user = await User.findOne({email}).select('+password');
        if(!user){
            return res.status(401).json({
                success:false,
                message: 'Invalide email or password'
            });
        }
        //check password
        const isPassword = await user.comparePassword(password);
        if(!isPassword){
            return res.status(401).json({
                success:false,
                message:'Invalid email or password'
            });
        }

        //check if banned
        if(user.isBanned){
            return res.status(403).json({
                success: false,
                message: 'Your account is banned'
            });
        }

        await createAuditLog({
            req,
            action: AUDIT_ACTIONS.LOGIN,
            resource: AUDIT_RESOURCES.USER,
            resourceId: user._id,
            details: {
                email: user.email,
                role: user.role
            }
        });

        res.json({
            success: true,
            data:{
                _id:user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                token: generateToken(user._id)
            }
        });
    }catch(error){
        res.status(400).json({
            success: false,
            message:error.message
        });
    }
};


// Admin-only: create a user and assign a role
const createUserByAdmin = async (req, res) => {
    try {
        const { firstName, lastName, name, email, password, role } = req.body;

        // Basic validation
        if (!email || !password || !name) {
            return res.status(400).json({ success: false, message: 'Name, email and password are required' });
        }

        // Check role validity
        if (role && !Object.values(ROLES).includes(role)) {
            return res.status(400).json({ success: false, message: 'Invalid role' });
        }

        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ success: false, message: 'User already exists' });
        }

        const createdUser = await User.create({
            name,
            email,
            password,
            firstName,
            lastName,
            role: role || ROLES.CLIENT
        });

        await createAuditLog({
            req,
            action: AUDIT_ACTIONS.CREATE,
            resource: AUDIT_RESOURCES.USER,
            resourceId: createdUser._id,
            details: {
                createdRole: createdUser.role,
                createdEmail: createdUser.email
            }
        });

        res.status(201).json({
            success: true,
            data: {
                _id: createdUser._id,
                name: createdUser.name,
                email: createdUser.email,
                role: createdUser.role
            }
        });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

// @desc   ban / unban user
// @route  PUT /api/auth/users/:userId/ban
// @access  ADMIN ONLYYYYYY  AAAAAAAAA
const banUser = async (req, res) => {
    try {
        const { userId } = req.params;
        const { isBanned } = req.body;

        const user = await User.findByIdAndUpdate(
            userId,
            { isBanned },
            { returnDocument: 'after' }
        );

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        await createAuditLog({
            req,
            action: isBanned ? AUDIT_ACTIONS.BAN_USER : AUDIT_ACTIONS.UNBAN_USER,
            resource: AUDIT_RESOURCES.USER,
            resourceId: user._id,
            details: {
                bannedBy: req.user._id,
                isBanned
            }
        });

        res.json({
            success: true,
            message: `User ${isBanned ? 'banned' : 'unbanned'} successfully`,
            data: user
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = { register, login, createUserByAdmin, banUser };
