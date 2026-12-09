package com.fittrack.backend.model;

import java.io.Serializable;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

public class DietPlan extends FitnessPlan {
    private static final long serialVersionUID = 1L;

    public static class Meal implements Serializable {
        private static final long serialVersionUID = 1L;
        private String label;
        private String items;

        public Meal(String label, String items) {
            this.label = label;
            this.items = items;
        }

        public String getLabel() { return label; }
        public String getItems() { return items; }
    }

    private int dailyEnergyKcal;
    private int proteinGrams;
    private int carbsGrams;
    private int fatsGrams;
    private double dailyWaterLiters;
    private String dietaryNotes;
    private final List<Meal> meals = new ArrayList<>();

    public DietPlan(String id, String planName, String memberId, String trainerId, String goal,
                    int durationWeeks, LocalDate startDate, boolean draft, int dailyEnergyKcal,
                    int proteinGrams, int carbsGrams, int fatsGrams, double dailyWaterLiters, String dietaryNotes) {
        super(id, planName, memberId, trainerId, goal, durationWeeks, startDate, draft);
        this.dailyEnergyKcal = dailyEnergyKcal;
        this.proteinGrams = proteinGrams;
        this.carbsGrams = carbsGrams;
        this.fatsGrams = fatsGrams;
        this.dailyWaterLiters = dailyWaterLiters;
        this.dietaryNotes = dietaryNotes;
    }

    @Override
    public String getPlanType() { return "DIET"; }

    public void addMeal(String label, String items) { meals.add(new Meal(label, items)); }
    public List<Meal> getMeals() { return Collections.unmodifiableList(meals); }

    public int getDailyEnergyKcal() { return dailyEnergyKcal; }
    public void setDailyEnergyKcal(int dailyEnergyKcal) { this.dailyEnergyKcal = dailyEnergyKcal; }
    public int getProteinGrams() { return proteinGrams; }
    public void setProteinGrams(int proteinGrams) { this.proteinGrams = proteinGrams; }
    public int getCarbsGrams() { return carbsGrams; }
    public void setCarbsGrams(int carbsGrams) { this.carbsGrams = carbsGrams; }
    public int getFatsGrams() { return fatsGrams; }
    public void setFatsGrams(int fatsGrams) { this.fatsGrams = fatsGrams; }
    public double getDailyWaterLiters() { return dailyWaterLiters; }
    public void setDailyWaterLiters(double dailyWaterLiters) { this.dailyWaterLiters = dailyWaterLiters; }
    public String getDietaryNotes() { return dietaryNotes; }
    public void setDietaryNotes(String dietaryNotes) { this.dietaryNotes = dietaryNotes; }
}