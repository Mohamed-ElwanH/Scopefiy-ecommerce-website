const Category = require("../models/category.model");
const CATEGORY_FIELDS = ["name", "slug", "isActive"];

exports.createCategory = async (req, res, next) => {
  try {
    const { name, slug } = req.body;
    const newCategory = await Category.create({ name, slug });
    res.status(200).json({ message: "Category created", data: newCategory });
  } catch (e) {
    next(e);
  }
};
exports.updateCategory = async (req, res, next) => {
  const { id } = req.params;
  const updates = {};
  for (const key of CATEGORY_FIELDS)
    if (req.body[key] !== undefined) updates[key] = req.body[key];
  try {
    const updatedCategory = await Category.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });
    if (!updatedCategory) return res.status(404).json("Category not found");
       res.status(200).json({ message: "Category updated", data: updatedCategory });
  } catch (e) {
    next(e);
  }
};
exports.getAllCategories = async (req, res) => {
  try {
    const allCategories = await Category.find({ isDeleted: false, isActive: true });
    res.status(200).json({ message: "Categories list", data: allCategories });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
exports.getAllCategoriesAdmin = async (req, res) => {
  try {
    const allCategories = await Category.find();
    res.status(200).json({ message: "All categories (admin)", data: allCategories });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
exports.getCategoryByIdAdmin = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) return res.status(404).json({ error: "Category not found" });
    res.status(200).json({ message: "Get category by id (admin)", data: category });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
exports.getCategoryBySlug = async (req, res)=>{
    const slug = req.params.slug;
    if(!slug) 
        return res.status(400).json({error: 'Slug param required'})
    try{
        const category = await Category.findOne({ slug, isDeleted: false, isActive: true });
        res.status(200).json({message:`Get category by slug: ${slug}`, data: category});

    }catch(e){
        res.status(500).json({error: e.message})
    }
}

exports.deleteCategory = async (req, res) => {
  const { id } = req.params;
  try {
    const category = await Category.findByIdAndUpdate(id, { isDeleted: true }, { new: true });
    if (!category) return res.status(404).json({ error: "Category not found" });
    res.status(200).json({ message: "Category deleted", data: category });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};