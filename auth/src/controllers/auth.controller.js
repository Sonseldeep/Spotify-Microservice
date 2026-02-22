import userModel from "../models/user.model.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import config from "../config/config.js";
import { publishToQueue } from "../broker/rabbit.js";

export async function register (req, res ) {
    try {

        const { email, password, fullname: {firstName, lastName} } = req.body;

        const  isUserAlreadyExists = await userModel.findOne({ email});

        if(isUserAlreadyExists) {
            return res.status(400).
                    json({ message: "User with this email already exists" });       
        }

        const salt = await bcrypt.genSalt(10);

        const hashedPassword = await bcrypt.hash(password, salt);

        const user = await userModel.create({
            email,
            password: hashedPassword,
            fullname: {
                firstName,
                lastName
            }
        });

        const token = jwt.sign({
            userId: user._id,
            role: user.role
        }, config.JWT_SECRET, { expiresIn: "2d" });

        await publishToQueue("user_registered", {
            id: user._id,
            email: user.email,
            fullname: user.fullname,
            role: user.role
        });

        res.cookie("token", token);


        res.status(201).json({
            message: "User registered successfully",
            user: {
                id: user._id,
                email: user.email,
                fullname: user.fullname,
                role: user.role
            }
        });
   

    } catch (error) {
        console.error("Error in register controller:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}


export async function googleAuthCallback (req, res) {
    const user = req.user;

    if(!user) {
        return res.status(400).json({ 
            message: "Google authentication failed" 
        });
    }

    const isUserAlreadyExists = await userModel.findOne({
        $or: [
            { email: user.emails[0].value },
            { googleId: user.id }
        ]
    });

    if(isUserAlreadyExists) {
        const token = jwt.sign({
            id: isUserAlreadyExists._id,
            role: isUserAlreadyExists.role
        }, config.JWT_SECRET, { expiresIn: "2d" });

        res.cookie("token", token);

 return res.status(200).json({
        message: "user logged in successfully",
        user: {
            id: isUserAlreadyExists._id,
            email: isUserAlreadyExists.email,
            fullname: isUserAlreadyExists.fullname,
            role: isUserAlreadyExists.role

        }
    });
    
    }



    const newUser = await userModel.create({
        googleId: user.id,
        email: user.emails[0].value,
        fullname: {
            firstName: user.name.givenName,
            lastName: user.name.familyName
        }
     });

     await publishToQueue("user_registered", {
        id: newUser._id,
        email: newUser.email,
        fullname: newUser.fullname,
        role: newUser.role
    });

     const token = jwt.sign({
        id: newUser._id,
        role: newUser.role
    }, config.JWT_SECRET, { expiresIn: "2d" });

    res.cookie("token", token);

    res.status(201).json({
        message: "User registered successfully",
        user: {
            id: newUser._id,
            email: newUser.email,
            fullname: newUser.fullname,
            role: newUser.role
        }
    });
    
}