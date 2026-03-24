package com.bidsmart.service;

import com.bidsmart.dto.UserProfileResponse;
import com.bidsmart.dto.UserProfileUpdateRequest;
import com.bidsmart.entity.User;
import com.bidsmart.repository.UserRepository;
import com.bidsmart.repository.AuctionRepository;
import com.bidsmart.repository.BidRepository;
import org.springframework.stereotype.Service;
import com.bidsmart.entity.Bid;
import java.time.Instant;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final AuctionRepository auctionRepository;
    private final BidRepository bidRepository;

    public UserService(UserRepository userRepository,
                       AuctionRepository auctionRepository,
                       BidRepository bidRepository) {
        this.userRepository = userRepository;
        this.auctionRepository = auctionRepository;
        this.bidRepository = bidRepository;
    }

    public UserProfileResponse getUserProfile(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        return toProfileResponse(user);
    }

    public UserProfileResponse updateUserProfile(String username, UserProfileUpdateRequest request) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        
        if (request.getEmail() != null && !request.getEmail().isEmpty()) {
            user.setEmail(request.getEmail());
        }
        if (request.getBio() != null && !request.getBio().isEmpty()) {
            user.setBio(request.getBio());
        }
        if (request.getName() != null) user.setName(request.getName());
        if (request.getAge() != null) user.setAge(request.getAge());
        if (request.getPhone() != null) user.setPhone(request.getPhone());
        if (request.getInterests() != null) user.setInterests(request.getInterests());
        
        userRepository.save(user);
        return toProfileResponse(user);
    }

    private UserProfileResponse toProfileResponse(User user) {
        UserProfileResponse response = new UserProfileResponse();
        response.setId(user.getId());
        response.setUsername(user.getUsername());
        response.setEmail(user.getEmail());
        response.setBio(user.getBio());
        response.setCreatedAt(user.getCreatedAt());
        response.setLastLogin(user.getLastLogin());
        double moneyBidded = 0.0;
        double moneySpent = 0.0;
        if (user.getBids() != null) {
            moneyBidded = user.getBids().stream().mapToDouble(Bid::getAmount).sum();
            moneySpent = user.getBids().stream()
                    .filter(b -> b.getAuction().getEndTime().isBefore(Instant.now()) && 
                            b.getAmount().equals(b.getAuction().getCurrentBid()))
                    .mapToDouble(Bid::getAmount).sum();
        }

        response.setTotalAuctions((int) auctionRepository.countByCreatedBy(user));
        response.setTotalBids((int) bidRepository.countByBidder(user));
        response.setMoneyBidded(moneyBidded);
        response.setMoneySpent(moneySpent);
        response.setName(user.getName());
        response.setAge(user.getAge());
        response.setPhone(user.getPhone());
        response.setInterests(user.getInterests());
        return response;
    }
}
