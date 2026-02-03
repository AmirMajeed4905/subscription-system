const Channel = require("../models/Channel.Model");

const Subscription = require("../models/Subscription.Model");
const asyncHandler = require("../utils/asyncHandler");

// Create channel
exports.createChannel = asyncHandler(async (req, res) => {
  const { channelName, description, avatar } = req.body;
  const channel = await Channel.create({
    owner: req.user.id,
    channelName,
    description,
    avatar
  });
  res.json(channel);
});


// Get all channels with pagination
exports.getAllChannels = asyncHandler(async (req, res) => {
const page = parseInt(req.query.page) || 1;
const limit = parseInt(req.query.limit) || 10;
const skip = (page - 1) * limit;

const total = await Channel.countDocuments();

const channels = await Channel.find()
  .populate("owner", "name avatar")
  .skip(skip)
  .limit(limit)
  .sort({ createdAt: -1 });

res.json({
  totalChannels: total,
  page,
  totalPages: Math.ceil(total / limit),
  channels
});
});


// Get channel details
exports.searchChannels = asyncHandler(async (req, res) => {
  const { query, page = 1, limit = 10 } = req.query;

  if (!query) return res.status(400).json({ message: "Query parameter is required" });

  const skip = (page - 1) * limit;

  // Search channels by name (case-insensitive, partial match)
  const channels = await Channel.find({
    channelName: { $regex: query, $options: "i" }  // i = case-insensitive
  })
    .populate("owner", "name avatar")
    .skip(skip)
    .limit(parseInt(limit))
    .sort({ createdAt: -1 });

  const total = await Channel.countDocuments({
    channelName: { $regex: query, $options: "i" }
  });

  res.json({
    totalResults: total,
    page: parseInt(page),
    totalPages: Math.ceil(total / limit),
    channels
  });
});

// // Subscribe to channel
// exports.subscribe = asyncHandler(async (req, res) => {
//   if (req.user.id === req.params.id) 
//     return res.status(400).json({ message: "Cannot subscribe to your own channel" });

//   const sub = await Subscription.create({
//     subscriber: req.user.id,
//     channel: req.params.id
//   });
//   res.json({ message: "Subscribed!" });
// });

exports.subscribe = asyncHandler(async (req, res) => {
  const channel = await Channel.findById(req.params.id);
  if (!channel) return res.status(404).json({ message: "Channel not found" });

  if (channel.owner.toString() === req.user.id) {
    return res.status(400).json({ message: "Cannot subscribe to your own channel" });
  }

  const sub = await Subscription.create({
    subscriber: req.user.id,
    channel: req.params.id
  });

  res.json({ message: "Subscribed!" });
});




// Unsubscribe
exports.unsubscribe = asyncHandler(async (req, res) => {
  await Subscription.deleteOne({
    subscriber: req.user.id,
    channel: req.params.id
  });
  res.json({ message: "Unsubscribed!" });
});

// Subscriber count
exports.getSubscribers = asyncHandler(async (req, res) => {

  const count = await Subscription.countDocuments({ channel: req.params.id });
  res.json({ subscribers: count });
});

// Get all subscribers of a channel
// Get subscriber list with pagination
exports.getSubscriberList = asyncHandler(async (req, res) => {
  const channelId = req.params.id;
  const page = parseInt(req.query.page) || 1;   // default page 1
  const limit = parseInt(req.query.limit) || 10; // default 10 per page
  const skip = (page - 1) * limit;

  // Total subscribers count
  const total = await Subscription.countDocuments({ channel: channelId });

  // Fetch paginated subscribers
  const subs = await Subscription.find({ channel: channelId })
    .populate("subscriber", "name avatar email")
    .skip(skip)
    .limit(limit);

  const list = subs.map(s => s.subscriber);

  res.json({
    totalSubscribers: total,
    page,
    totalPages: Math.ceil(total / limit),
    subscribers: list
  });
});

