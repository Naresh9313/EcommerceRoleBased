const Product = require('../models/Product');
const {
  uploadToCloudinary,
  deleteFromCloudinary,
} = require('../utils/cloudinaryUpload');

const getProducts = async (req, res, next) => {
  try {
    const {
      keyword,
      category,
      minPrice,
      maxPrice,
      sort = 'newest',
      page = 1,
      limit = 20,
    } = req.query;

    const filter = {};

    if (keyword && keyword.trim()) {
      const escaped = keyword.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [
        { name: { $regex: escaped, $options: 'i' } },
        { description: { $regex: escaped, $options: 'i' } },
        { category: { $regex: escaped, $options: 'i' } },
      ];
    }

    if (category && category !== 'All') {
      filter.category = category;
    }

    if (minPrice !== undefined && minPrice !== '') {
      filter.price = { ...filter.price, $gte: Number(minPrice) };
    }

    if (maxPrice !== undefined && maxPrice !== '') {
      filter.price = { ...filter.price, $lte: Number(maxPrice) };
    }

    let sortOption = { createdAt: -1 };
    if (sort === 'price_asc') sortOption = { price: 1 };
    if (sort === 'price_desc') sortOption = { price: -1 };

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(100, Math.max(1, Number(limit) || 20));
    const skip = (pageNum - 1) * limitNum;

    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate('seller', 'name email role')
        .sort(sortOption)
        .skip(skip)
        .limit(limitNum),
      Product.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      count: products.length,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
      products,
    });
  } catch (error) {
    next(error);
  }
};

const getCategories = async (req, res, next) => {
  try {
    const categories = await Product.distinct('category');
    res.status(200).json({
      success: true,
      categories: categories.sort(),
    });
  } catch (error) {
    next(error);
  }
};

const getMyProducts = async (req, res, next) => {
  try {
    const query = req.user.role === 'admin' ? {} : { seller: req.user._id };
    const products = await Product.find(query)
      .populate('seller', 'name email role')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    next(error);
  }
};

const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).populate(
      'seller',
      'name email role'
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.',
      });
    }

    res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    next(error);
  }
};

const createProduct = async (req, res, next) => {
  try {
    const { name, description, price, originalPrice, brand, category, stock } = req.body;

    if (!name || !description || price === undefined || !category) {
      return res.status(400).json({
        success: false,
        message: 'Name, description, price, and category are required.',
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Product image file is required for Cloudinary upload.',
      });
    }

    const uploadResult = await uploadToCloudinary(req.file.buffer);
    const numericPrice = Number(price);
    const numericOriginalPrice =
      originalPrice !== undefined && originalPrice !== ''
        ? Number(originalPrice)
        : Math.round(numericPrice * 1.2);

    const product = await Product.create({
      name,
      description,
      price: numericPrice,
      originalPrice: numericOriginalPrice,
      brand: brand || 'NareshPrajapati Partner',
      category,
      stock: stock !== undefined ? Number(stock) : 10,
      image: uploadResult.url,
      imagePublicId: uploadResult.publicId,
      seller: req.user._id,
    });

    const populated = await product.populate('seller', 'name email role');

    res.status(201).json({
      success: true,
      product: populated,
    });
  } catch (error) {
    next(error);
  }
};

const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.',
      });
    }

    if (
      req.user.role !== 'admin' &&
      product.seller.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only edit your own products.',
      });
    }

    const { name, description, price, originalPrice, brand, category, stock } = req.body;

    if (name !== undefined) product.name = name;
    if (description !== undefined) product.description = description;
    if (price !== undefined) product.price = Number(price);
    if (originalPrice !== undefined && originalPrice !== '') {
      product.originalPrice = Number(originalPrice);
    }
    if (brand !== undefined) product.brand = brand;
    if (category !== undefined) product.category = category;
    if (stock !== undefined) product.stock = Number(stock);

    if (req.file) {
      const uploadResult = await uploadToCloudinary(req.file.buffer);
      if (product.imagePublicId) {
        await deleteFromCloudinary(product.imagePublicId);
      }
      product.image = uploadResult.url;
      product.imagePublicId = uploadResult.publicId;
    }

    await product.save();
    const populated = await product.populate('seller', 'name email role');

    res.status(200).json({
      success: true,
      product: populated,
    });
  } catch (error) {
    next(error);
  }
};

const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.',
      });
    }

    if (
      req.user.role !== 'admin' &&
      product.seller.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only delete your own products.',
      });
    }

    if (product.imagePublicId) {
      await deleteFromCloudinary(product.imagePublicId);
    }

    await product.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Product deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProducts,
  getCategories,
  getMyProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
