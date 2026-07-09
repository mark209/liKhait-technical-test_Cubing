class Category < ApplicationRecord
  has_many :expenses, dependent: :destroy

  before_validation :normalize_name

  validates :name, presence: { message: "is required" }
  validates :name, uniqueness: { case_sensitive: false, message: "already exists" }, allow_blank: true

  private

  def normalize_name
    self.name = name.to_s.strip
  end
end
