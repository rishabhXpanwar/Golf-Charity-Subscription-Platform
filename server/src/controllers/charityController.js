import Charity from '../models/Charity.js'
import cloudinary from '../utils/cloudinary.js'

export const getCharities = async (req, res) => {
  try {
    const { featured, active } = req.query
    
    const filter = {}
    if (featured === 'true') filter.isFeatured = true
    if (active !== 'false') filter.isActive = true
    
    const charities = await Charity.find(filter)
      .sort({ isFeatured: -1, name: 1 })
    
    res.json(charities)
  } catch (error) {
    console.error('Get charities error:', error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const getCharity = async (req, res) => {
  try {
    const { id } = req.params
    
    const charity = await Charity.findById(id)
    
    if (!charity) {
      return res.status(404).json({ message: 'Charity not found' })
    }
    
    res.json(charity)
  } catch (error) {
    console.error('Get charity error:', error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const createCharity = async (req, res) => {
  try {
    const { name, description, shortDescription, website, email, phone, address, isFeatured } = req.body
    
    const charity = await Charity.create({
      name,
      description,
      shortDescription,
      website,
      email,
      phone,
      address,
      isFeatured: isFeatured || false
    })
    
    res.status(201).json(charity)
  } catch (error) {
    console.error('Create charity error:', error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const updateCharity = async (req, res) => {
  try {
    const { id } = req.params
    const updateData = req.body
    
    const charity = await Charity.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    )
    
    if (!charity) {
      return res.status(404).json({ message: 'Charity not found' })
    }
    
    res.json(charity)
  } catch (error) {
    console.error('Update charity error:', error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const deleteCharity = async (req, res) => {
  try {
    const { id } = req.params
    
    const charity = await Charity.findByIdAndDelete(id)
    
    if (!charity) {
      return res.status(404).json({ message: 'Charity not found' })
    }
    
    res.json({ message: 'Charity deleted successfully' })
  } catch (error) {
    console.error('Delete charity error:', error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const addCharityEvent = async (req, res) => {
  try {
    const { id } = req.params
    const { title, description, date, location, image } = req.body
    
    const charity = await Charity.findByIdAndUpdate(
      id,
      { $push: { events: { title, description, date, location, image } } },
      { new: true }
    )
    
    if (!charity) {
      return res.status(404).json({ message: 'Charity not found' })
    }
    
    res.json(charity)
  } catch (error) {
    console.error('Add charity event error:', error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const removeCharityEvent = async (req, res) => {
  try {
    const { id, eventId } = req.params
    
    const charity = await Charity.findByIdAndUpdate(
      id,
      { $pull: { events: { _id: eventId } } },
      { new: true }
    )
    
    if (!charity) {
      return res.status(404).json({ message: 'Charity not found' })
    }
    
    res.json(charity)
  } catch (error) {
    console.error('Remove charity event error:', error)
    res.status(500).json({ message: 'Server error' })
  }
}

export const uploadCharityImage = async (req, res) => {
  try {
    const { id } = req.params
    
    if (!req.file) {
      return res.status(400).json({ message: 'No image provided' })
    }
    
    const result = await cloudinary.uploader.upload(req.file.path, {
      folder: 'charities',
      transformation: [
        { width: 800, height: 600, crop: 'limit' }
      ]
    })
    
    const charity = await Charity.findByIdAndUpdate(
      id,
      { $push: { images: result.secure_url } },
      { new: true }
    )
    
    if (!charity) {
      return res.status(404).json({ message: 'Charity not found' })
    }
    
    res.json({ imageUrl: result.secure_url, charity })
  } catch (error) {
    console.error('Upload charity image error:', error)
    res.status(500).json({ message: 'Server error' })
  }
}
