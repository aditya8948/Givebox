const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User, Charity, sequelize } = require('../models');

// helper to generate jwt token

const generateToken = (user) =>{
    return jwt.sign(
        {id: user.id, email: user.email, role: user.role},
        process.env.JWT_SECRET,
        {expiresIn: process.env.JWT_EXPIRES_IN}
    );
};


// POST API/auth/register

exports.register = async (req, res) => {
  try {
    const {
      full_name,
      email,
      password,
      role,
      charity_name,
      name,
      category,
      registration_number,
      mission,
      vision,
      description,
      city,
      state,
      postal_code
    } = req.body || {};

    if (!full_name || !email || !password) {
      return res.status(400).json({ error: 'Full name, email, and password are required.' });
    }

    const userRole = role === 'charity' ? 'charity' : 'donor';
    const orgName = charity_name || name;

    if (userRole === 'charity') {
      if (!orgName || !category || !registration_number || !mission || !description || !city || !state || !postal_code) {
        return res.status(400).json({ error: 'All required charity details must be filled.' });
      }

      const regExists = await Charity.findOne({ where: { registration_number } });
      if (regExists) {
        return res.status(400).json({ error: 'Registration number is already registered.' });
      }
    }

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'Email is already registered.' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const result = await sequelize.transaction(async (t) => {
      const user = await User.create(
        {
          full_name,
          email,
          password: hashedPassword,
          role: userRole
        },
        { transaction: t }
      );

      let charity = null;
      if (userRole === 'charity') {
        charity = await Charity.create(
          {
            user_id: user.id,
            name: orgName,
            category,
            registration_number,
            mission,
            vision: vision || null,
            description,
            city,
            state,
            postal_code,
            verification_status: 'pending'
          },
          { transaction: t }
        );
      }

      return { user, charity };
    });

    const token = generateToken(result.user);

    return res.status(201).json({
      message:
        userRole === 'charity'
          ? 'Charity registered successfully. Waiting for admin approval.'
          : 'User registered successfully',
      user: {
        id: result.user.id,
        full_name: result.user.full_name,
        email: result.user.email,
        role: result.user.role
      },
      charity: result.charity,
      token
    });
  } catch (error) {
    console.error('Registration error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};


// POST /API/auth/login

exports.login = async(req, res)=>{
    try {
        const {email, password} = req.body || {};
        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password are required.' });
        }
        
        const user = await User.findOne({where: {email}});
        if(!user){
            return res.status(401).json({error: 'Invalid email or password.'});
        }

        const isMatch = await bcrypt.compare(password, user.password);
         if (!isMatch) {
          return res.status(401).json({ error: 'Invalid email or password.' });
        }


        const token = generateToken(user);

        return res.status(200).json({
            message: 'Login successful',
            user: {
                id: user.id,
                full_name: user.full_name,
                email: user.email,
                role: user.role
            },
            token
        });
    } catch (error) {
        console.error('Login error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
}

//GET /API/auth/profile(protected)

exports.getProfile = async (req, res)=>{
    try {
        return res.status(200).json({user: req.user});
    } catch (error) {
        return res.status(500).json({error: 'Internal server error'});
    }
}

// PUT /API/auth/profile (protected )

exports.updateProfile = async(req, res)=>{
    try {
        const {full_name} = req.body || {};
        const user = await User.findByPk(req.user.id);

        if(full_name){
            user.full_name = full_name;
            await user.save();
        }
        return res.status(200).json({
            message: 'Profile updated successfully',
            user: {
                id: user.id,
                full_name: user.full_name,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        return res.status(500).json({ error: 'Internal server error' });
  }
};