const User = require('../models/User');
const jwt = require('jsonwebtoken');
const { ROLES } = require('../constants');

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


module.exports = { register, login };
