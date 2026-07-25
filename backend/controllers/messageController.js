const asyncHandler = require("express-async-handler");
const mongoose = require("mongoose");
const Message = require("../modles/messageModel");
const User = require("../modles/userModle");
const Chat = require("../modles/chatModel");
const sendMessage = asyncHandler(async (req, res) => {
  const { content, chatId } = req.body;

  if (!content || !chatId) {
    return res.status(400).json({ message: "Content and chatId are required" });
  }

  try {
    let message = await Message.create({
      sender: req.user._id,
      content,
      chat: chatId,
    });

    message = await message.populate("sender", "name pic email");
    message = await message.populate({
      path: "chat",
      populate: [{ path: "users", select: "name pic email" }, { path: "latestMessage.sender", select: "name pic email" }],
    });

    await Chat.findByIdAndUpdate(chatId, { latestMessage: message._id });

    res.status(200).json(message);
  } catch (error) {
    console.error("❌ Send message failed:", error);
    res.status(500).json({ message: error.message });
  }
});

const allMessages = asyncHandler(async (req, res) => {
  const { chatId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(chatId)) {
    return res.status(400).json({ message: "Invalid chat ID format" });
  }

  try {
    const messages = await Message.find({ chat: chatId })
      .populate("sender", "name pic email")
      .populate({ path: "chat", populate: { path: "users", select: "name pic email" } });

    res.status(200).json(messages);
  } catch (error) {
    console.error("❌ Fetch all messages failed:", error);
    res.status(500).json({ message: error.message });
  }
});

module.exports = { sendMessage, allMessages };
