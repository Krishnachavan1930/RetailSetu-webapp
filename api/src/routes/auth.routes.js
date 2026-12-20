import express from "express";
import {
  checkSession,
  loginUser,
  registerUser,
  signout,
  verifyOTP,
  registerWithGoogle,
  upatePassword,
  forgotPassword,
  verifyResetOTP,
  resetPassword,
  changeAdminPassword,
} from "../controller/auth.controller.js";
import authenticate from "../middleware/authenticat.js";
const router = express.Router();



router.route("/register").post(registerUser);

router.post("/verify-otp", verifyOTP);
router.post("/registerWithGoogle", registerWithGoogle);

router.post("/login", loginUser);

router.delete("/signout", signout);
router.get("/session", checkSession);
router.post("/updatePassword", upatePassword);

// Change password (requires authentication)
router.put("/changePassword", authenticate, changeAdminPassword);

// forgot password route
router.post("/forgotPassword", forgotPassword); // send otp to email 
router.post('/verifyResetOTP', verifyResetOTP); // verify otp
router.post('/resetPassword', resetPassword); // reset password

export default router;
