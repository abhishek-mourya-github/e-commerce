const Joi = require("joi");

const validateCreatePost = (data) => {
  const schema = Joi.object({
    name: Joi.string().trim().required(),
    slug: Joi.string().lowercase().required(),
    description: Joi.string().required(),
    price: Joi.number().required(),
    stock: Joi.number().min(0).required(),
    category: Joi.array().items(Joi.string()).required(),
    brand: Joi.string().optional(),
    images: Joi.array().items(
        Joi.object({
          public_id: Joi.string().required(),
          url: Joi.string().uri().required(),
        })).min(1).required(),
    discount: Joi.number().min(0).optional(),
    isFeatured: Joi.boolean().optional(),
    userId : Joi.string().required(),
  });
  return schema.validate(data);
};

module.exports = validateCreatePost;