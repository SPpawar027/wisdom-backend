import follow from "../model/follow.js";
import user from "../model/user.js";
import {
  getCurrentUser,
  loginUser,
  refreshAccessToken,
  registerUser,
} from "../services/auth.service.js";

const register = async (req, res) => {
  try {
    const { username, email, password } = req.body;
    console.log("🚀 ~ register ~  req.body:", req.body);
    const user = await registerUser(username, email, password);
    const safeUser = {
      id: user._id,
      username: user.username,
      email: user.email,
      accessToken: user.accessToken,
      refreshToken: user.refreshToken,
    };
    return res.status(200).json({
      status: 200,
      message: "user registered successfully",
      user: safeUser,
    });
  } catch (error) {
    console.log("🚀 ~ register ~ error:", error);
    return res.status(500).json({
      status: 500,
      message: "internal server error",
      error: error.message,
    });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const { accessToken, refreshToken } = await loginUser(email, password);
    const formatResponse = {
      status: 200,
      accessToken,
      refreshToken,
      message: "user logged in successfully",
    };
    return res.status(200).json(formatResponse);
  } catch (error) {
    console.log("🚀 ~ login ~ error:", error);
    return res.status(500).json({
      status: 500,
      message: "internal server error",
      error: error.message,
    });
  }
};

const me = async (req, res) => {
  if (!req.user) {
    return res.status(400).json({ message: "user not found" });
  }

  try {
    // const userResult = await getCurrentUser(req.user.id);
    const userResult = await getCurrentUser(req.user.id);

    const safeUser = {
      id: userResult.user._id,
      username: userResult.user.username,
      email: userResult.user.email,
      stats: {
        followersCount: userResult.stats.followersCount,
        followingCount: userResult.stats.followingCount,
      },
    };
    return res.status(200).json({ status: 200, safeUser });
  } catch (error) {
    console.log("🚀 ~ auth.controller.js:60 ~ me ~ error:", error);
    return res
      .status(500)
      .json({ status: 500, message: "internal server error" });
  }
};

const refresh = async (req, res) => {
  try {
    const { refreshToken } = req.body;
    const { accessToken, refreshToken: newRefreshToken } =
      await refreshAccessToken(refreshToken);
    return res.status(200).json({
      accessToken,
      refreshToken: newRefreshToken,
      message: "access token refreshed successfully",
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "internal server error", error: error.message });
  }
};

const logout = (req, res) => {
  return res.status(200).json({ status: 200, message: "logout successfully" });
};
export default {
  register,
  login,
  me,
  refresh,
  logout,
};
