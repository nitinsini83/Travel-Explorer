const mongoose = require('mongoose');

const authorLookupStages = () => ([
  {
    $lookup: {
      from: 'users',
      localField: 'author',
      foreignField: '_id',
      as: '_a',
      pipeline: [{ $project: { username: 1, profilePicture: 1 } }]
    }
  },
  { $addFields: { author: { $arrayElemAt: ['$_a', 0] } } },
  { $project: { _a: 0 } }
]);

function buildExploreMatch(search, userId) {
  const match = {};
  if (userId && mongoose.Types.ObjectId.isValid(userId)) {
    match.author = new mongoose.Types.ObjectId(userId);
  }
  if (search && String(search).trim()) {
    const escaped = String(search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    match.$or = [
      { location: regex },
      { title: regex },
      { tags: regex },
      { caption: regex }
    ];
  }
  return match;
}

function enrichExplorePost(p, userIdStr) {
  const likes = p.likes || [];
  const savedBy = p.savedBy || [];
  const uid = userIdStr ? String(userIdStr) : '';
  return {
    ...p,
    placeName: p.location,
    description: p.caption || '',
    userId: p.author?._id || p.author,
    likeCount: likes.length,
    isLiked: Boolean(uid && likes.some((id) => String(id) === uid)),
    isSaved: Boolean(uid && savedBy.some((id) => String(id) === uid))
  };
}

module.exports = {
  authorLookupStages,
  buildExploreMatch,
  enrichExplorePost
};
