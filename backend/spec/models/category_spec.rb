require 'rails_helper'

RSpec.describe Category, type: :model do
  it "requires a name" do
    category = described_class.new(name: "")

    expect(category).not_to be_valid
    expect(category.errors[:name]).to include("is required")
  end

  it "requires a unique name" do
    described_class.create!(name: "Food")
    category = described_class.new(name: "Food")

    expect(category).not_to be_valid
    expect(category.errors[:name]).to include("already exists")
  end
end
