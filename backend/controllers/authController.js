const bcrypt = require('bcrypt');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');
const User = require('../models/User');
const { getJwtSecret } = require('../utils/jwtSecret');

const JWT_SECRET = getJwtSecret();
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || '';
const googleClient = new OAuth2Client(GOOGLE_CLIENT_ID);

exports.register = async (req, res) => {
  try {
    const { username, email, password } = req.body;
    
    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = new User({
      username,
      email,
      password: hashedPassword
    });

    const savedUser = await newUser.save();
    
    const token = jwt.sign({ id: savedUser._id }, JWT_SECRET, { expiresIn: '1d' });
    
    res.status(201).json({ 
        token, 
        user: { id: savedUser._id, username: savedUser.username, email: savedUser.email } 
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: 'User not found' });

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) return res.status(400).json({ error: 'Invalid credentials' });

    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '1d' });
    
    res.status(200).json({ 
        token, 
        user: { id: user._id, username: user.username, email: user.email } 
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.googleLogin = async (req, res) => {
  try {
    const { credential } = req.body;
    if (!credential) {
      return res.status(400).json({ error: 'Google credential is required' });
    }
    if (!GOOGLE_CLIENT_ID) {
      return res.status(500).json({ error: 'GOOGLE_CLIENT_ID is not configured on server' });
    }

    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();
    const email = payload?.email?.toLowerCase();
    const emailVerified = payload?.email_verified;

    if (!email || !emailVerified) {
      return res.status(400).json({ error: 'Google email is not verified' });
    }

    let user = await User.findOne({ email });
    if (!user) {
      const baseUsername = (payload?.name || email.split('@')[0] || 'explorer')
        .toLowerCase()
        .replace(/[^a-z0-9_]/g, '')
        .slice(0, 18);
      let username = baseUsername.length >= 3 ? baseUsername : `user_${baseUsername}`.slice(0, 18);
      // Ensure username uniqueness
      while (await User.findOne({ username })) {
        username = `${baseUsername}_${Math.floor(Math.random() * 9999)}`.slice(0, 22);
      }

      const randomPassword = crypto.randomBytes(24).toString('hex');
      const hashedPassword = await bcrypt.hash(randomPassword, 10);

      user = await User.create({
        username,
        email,
        password: hashedPassword,
        profilePicture: payload?.picture || '',
      });
    }

    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '1d' });
    return res.status(200).json({
      token,
      user: { id: user._id, username: user.username, email: user.email },
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Google login failed' });
  }
};

exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.status(200).json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateProfile = async (req, res) => {
    try {
        const { bio, username, email } = req.body;
        let updateData = {};
        
        if (bio !== undefined) updateData.bio = bio;
        if (username) updateData.username = username;
        if (email) updateData.email = email;
        
        if (req.file) {
            updateData.profilePicture = req.file.path;
        } else if (req.body.profilePicture) {
            updateData.profilePicture = req.body.profilePicture;
        }

        const updatedUser = await User.findByIdAndUpdate(
            req.user.id,
            { $set: updateData },
            { new: true, runValidators: true }
        ).select('-password');

        res.status(200).json({ user: updatedUser });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getUserById = async (req, res) => {
    try {
        const targetUser = await User.findById(req.params.id).select('-password');
        if (!targetUser) return res.status(404).json({ error: 'User not found' });
        res.status(200).json(targetUser);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.followUser = async (req, res) => {
    try {
        const targetId = req.params.id;
        const myId = req.user.id;

        if (targetId === myId) {
            return res.status(400).json({ error: 'You cannot follow yourself.' });
        }

        const [me, target] = await Promise.all([
            User.findById(myId),
            User.findById(targetId)
        ]);

        if (!me || !target) return res.status(404).json({ error: 'User not found.' });

        const alreadyFollowing = me.following.some((id) => id.toString() === targetId);

        if (alreadyFollowing) {
            // Unfollow
            me.following = me.following.filter((id) => id.toString() !== targetId);
            target.followers = target.followers.filter((id) => id.toString() !== myId);
        } else {
            // Follow
            me.following.push(targetId);
            target.followers.push(myId);
        }

        await Promise.all([me.save(), target.save()]);

        res.status(200).json({
            following: !alreadyFollowing,
            followersCount: target.followers.length,
            followingCount: me.following.length,
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

