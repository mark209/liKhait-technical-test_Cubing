require 'rails_helper'

RSpec.describe Expense, type: :model do
  let(:category) { Category.create!(name: "Food") }

  it "allows an expense dated today" do
    expense = described_class.new(
      description: "Lunch",
      amount: 100.00,
      category: category,
      date: Date.current
    )

    expect(expense).to be_valid
  end

  it "allows a past expense date" do
    expense = described_class.new(
      description: "Coffee",
      amount: 50.00,
      category: category,
      date: Date.current.yesterday
    )

    expect(expense).to be_valid
  end

  it "rejects future expense dates" do
    expense = described_class.new(
      description: "Future lunch",
      amount: 150.00,
      category: category,
      date: Date.current.tomorrow
    )

    expect(expense).not_to be_valid
    expect(expense.errors[:date]).to include("cannot be in the future")
  end
end
