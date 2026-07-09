class Api::CategoriesController < ApplicationController
  def index
    categories = Category.order(:name)
    render json: categories
  end

  def create
    category = Category.new(category_params)

    if category.save
      Rails.logger.info("Category created successfully: #{category.id}")
      render json: category, status: :created
    else
      Rails.logger.warn("Category creation failed validation: #{category.errors.full_messages.join(', ')}")
      render json: { errors: category_error_messages(category) }, status: :unprocessable_entity
    end
  rescue ActiveRecord::RecordNotUnique
    Rails.logger.warn("Category creation failed validation: duplicate name")
    render json: { errors: [ "Category already exists." ] }, status: :unprocessable_entity
  end

  private

  def category_params
    params.require(:category).permit(:name)
  end

  def category_error_messages(category)
    return [ "Category name is required." ] if category.errors.of_kind?(:name, :blank)
    return [ "Category already exists." ] if category.errors.of_kind?(:name, :taken)

    category.errors.full_messages
  end
end
