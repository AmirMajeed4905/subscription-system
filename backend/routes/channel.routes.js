const express = require("express");
const router = express.Router();
const {
    createChannel,
    searchChannels,
    subscribe,
    unsubscribe,
    getSubscribers, 
    getSubscriberList,
    getAllChannels
} = require("../controllers/channel.controller");
const { protect } = require("../middlewares/authMiddleware");

// Channel endpoints
router.post("/", protect, createChannel);
router.get("/search", searchChannels);

// Subscription endpoints
router.post("/:id/subscribe", protect, subscribe);
router.delete("/:id/subscribe", protect, unsubscribe);
router.get("/:id/subscribers", getSubscribers);
// Subscriber list
router.get("/:id/subscribers/list", getSubscriberList);

router.get("/", getAllChannels);

module.exports = router;
