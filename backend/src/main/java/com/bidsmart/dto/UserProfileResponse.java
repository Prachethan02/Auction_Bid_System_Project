package com.bidsmart.dto;

import java.time.Instant;

public class UserProfileResponse {
    private Long id;
    private String username;
    private String email;
    private String bio;
    private Instant createdAt;
    private Instant lastLogin;
    private Integer totalAuctions;
    private Integer totalBids;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getBio() {
        return bio;
    }

    public void setBio(String bio) {
        this.bio = bio;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }

    public Instant getLastLogin() {
        return lastLogin;
    }

    public void setLastLogin(Instant lastLogin) {
        this.lastLogin = lastLogin;
    }

    public Integer getTotalAuctions() {
        return totalAuctions;
    }

    public void setTotalAuctions(Integer totalAuctions) {
        this.totalAuctions = totalAuctions;
    }

    public Integer getTotalBids() {
        return totalBids;
    }

    public void setTotalBids(Integer totalBids) {
        this.totalBids = totalBids;
    }
}
