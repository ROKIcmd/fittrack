package com.fittrack.backend.model;

public enum BillingCycle {
    WEEKLY(7, 0.30),
    MONTHLY(30, 1.0),
    QUARTERLY(90, 2.7),
    ANNUALLY(365, 10.0);

    private final int days;
    private final double priceMultiplier;

    BillingCycle(int days, double priceMultiplier) {
        this.days = days;
        this.priceMultiplier = priceMultiplier;
    }

    public int getDays() { return days; }

    public double calculatePrice(MembershipTier tier) {
        return tier.getMonthlyPrice() * priceMultiplier;
    }

    public static BillingCycle fromString(String raw) {
        if (raw == null || raw.isBlank()) return MONTHLY;
        return switch (raw.trim().toUpperCase()) {
            case "WEEKLY" -> WEEKLY;
            case "QUARTERLY" -> QUARTERLY;
            case "ANNUAL", "ANNUALLY" -> ANNUALLY;
            default -> MONTHLY;
        };
    }
}