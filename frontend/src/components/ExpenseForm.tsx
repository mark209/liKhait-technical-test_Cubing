/**
 * Form component for adding/editing expenses
 */

import React, { useEffect, useState } from "react";
import { Category, ExpenseFormData } from "../types";
import { createCategory, fetchCategories } from "../services/api";
import { TextField, SelectBox, Button, Modal } from "../vibes";
import { useExpenseForm } from "../hooks/useExpenseForm";
import { COLORS } from "../constants/colors";

interface ExpenseFormProps {
  initialData?: Partial<ExpenseFormData>;
  onSubmit: (data: ExpenseFormData) => Promise<void>;
  onCancel?: () => void;
  submitLabel?: string;
}

export function ExpenseForm({
  initialData,
  onSubmit,
  onCancel,
  submitLabel = "Add Expense",
}: ExpenseFormProps) {
  const { formData, errors, isSubmitting, handleChange, handleSubmit } =
    useExpenseForm({
      initialData,
      onSubmit,
    });
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);
  const [categoryLoadError, setCategoryLoadError] = useState("");
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [categoryCreateError, setCategoryCreateError] = useState("");
  const [isCreatingCategory, setIsCreatingCategory] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadCategories() {
      try {
        setIsLoadingCategories(true);
        setCategoryLoadError("");
        const data = await fetchCategories();
        if (isMounted) {
          setCategories(data);
        }
      } catch {
        if (isMounted) {
          setCategoryLoadError("Unable to load categories. Please try again.");
        }
      } finally {
        if (isMounted) {
          setIsLoadingCategories(false);
        }
      }
    }

    loadCategories();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!newCategoryName.trim()) {
      setCategoryCreateError("Category name is required.");
      return;
    }

    setIsCreatingCategory(true);
    setCategoryCreateError("");

    try {
      const category = await createCategory(newCategoryName);
      setCategories((currentCategories) =>
        [ ...currentCategories, category ].sort((a, b) =>
          a.name.localeCompare(b.name),
        ),
      );
      // Select the new category so the user can save the expense without reselecting it.
      handleChange("category", category.name);
      setNewCategoryName("");
      setIsCategoryModalOpen(false);
    } catch (error) {
      setCategoryCreateError(
        error instanceof Error
          ? error.message
          : "Unable to create category. Please try again.",
      );
    } finally {
      setIsCreatingCategory(false);
    }
  };

  const formStyle: React.CSSProperties = {
    display: "flex",
    flexDirection: "column",
    gap: "1rem",
  };

  const buttonGroupStyle: React.CSSProperties = {
    display: "flex",
    gap: "0.5rem",
    marginTop: "0.5rem",
  };

  const categoryFieldStyle: React.CSSProperties = {
    display: "flex",
    alignItems: "flex-end",
    gap: "0.75rem",
  };

  const categorySelectStyle: React.CSSProperties = {
    flex: 1,
  };

  const helperTextStyle: React.CSSProperties = {
    fontSize: "0.75rem",
    color: COLORS.danger,
    marginTop: "-0.5rem",
  };

  const statusTextStyle: React.CSSProperties = {
    fontSize: "0.75rem",
    color: COLORS.text.secondary,
    marginTop: "-0.5rem",
  };

  const categoryOptions = categories.map((category) => ({
    value: category.name,
    label: category.name,
  }));

  return (
    <>
      <form onSubmit={handleSubmit} style={formStyle}>
        <TextField
          label="Amount"
          type="number"
          step="0.01"
          placeholder="0.00"
          value={formData.amount}
          onChange={(e) => handleChange("amount", e.target.value)}
          error={errors.amount}
          fullWidth
          required
        />

        <TextField
          label="Description"
          type="text"
          placeholder="Enter description"
          value={formData.description}
          onChange={(e) => handleChange("description", e.target.value)}
          error={errors.description}
          fullWidth
          required
        />

        <div style={categoryFieldStyle}>
          <div style={categorySelectStyle}>
            <SelectBox
              label="Category"
              options={categoryOptions}
              value={formData.category}
              onChange={(e) => handleChange("category", e.target.value)}
              error={errors.category}
              disabled={isLoadingCategories}
              fullWidth
              required
            />
          </div>
          <Button
            type="button"
            variant="secondary"
            onClick={() => setIsCategoryModalOpen(true)}
            disabled={isSubmitting}
          >
            Add Category
          </Button>
        </div>
        {isLoadingCategories && (
          <span style={statusTextStyle}>Loading categories...</span>
        )}
        {categoryLoadError && (
          <span style={helperTextStyle}>{categoryLoadError}</span>
        )}

        <TextField
          label="Date"
          type="date"
          value={formData.date}
          onChange={(e) => handleChange("date", e.target.value)}
          error={errors.date}
          fullWidth
          required
        />

        <div style={buttonGroupStyle}>
          <Button
            type="submit"
            variant="primary"
            disabled={isSubmitting || isLoadingCategories}
            fullWidth
          >
            {isSubmitting ? "Submitting..." : submitLabel}
          </Button>
          {onCancel && (
            <Button
              type="button"
              variant="secondary"
              onClick={onCancel}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
          )}
        </div>
      </form>

      <Modal
        isOpen={isCategoryModalOpen}
        onClose={() => {
          setIsCategoryModalOpen(false);
          setCategoryCreateError("");
        }}
        title="Add Category"
      >
        <form onSubmit={handleCreateCategory} style={formStyle}>
          <TextField
            label="Category Name"
            type="text"
            placeholder="Enter category name"
            value={newCategoryName}
            onChange={(e) => {
              setNewCategoryName(e.target.value);
              if (categoryCreateError) {
                setCategoryCreateError("");
              }
            }}
            error={categoryCreateError}
            fullWidth
            required
          />

          <div style={buttonGroupStyle}>
            <Button
              type="submit"
              variant="primary"
              disabled={isCreatingCategory}
              fullWidth
            >
              {isCreatingCategory ? "Saving..." : "Save Category"}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setIsCategoryModalOpen(false);
                setCategoryCreateError("");
              }}
              disabled={isCreatingCategory}
            >
              Cancel
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
