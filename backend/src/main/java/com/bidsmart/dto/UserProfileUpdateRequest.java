package com.bidsmart.dto;

public class UserProfileUpdateRequest {
    private String email;
    private String bio;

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

    private String name;
    private Integer age;
    private String phone;
    private String interests;

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public Integer getAge() { return age; }
    public void setAge(Integer age) { this.age = age; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public String getInterests() { return interests; }
    public void setInterests(String interests) { this.interests = interests; }
}
