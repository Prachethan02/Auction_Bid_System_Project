package com.bidsmart.service;

import com.bidsmart.dto.AuctionRequest;
import com.bidsmart.dto.AuctionResponse;
import com.bidsmart.dto.BidResponse;
import com.bidsmart.entity.Auction;
import com.bidsmart.entity.Bid;
import com.bidsmart.entity.User;
import com.bidsmart.repository.AuctionRepository;
import com.bidsmart.repository.BidRepository;
import com.bidsmart.repository.UserRepository;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AuctionService {

    private final AuctionRepository auctionRepository;
    private final UserRepository userRepository;
    private final BidRepository bidRepository;

    public AuctionService(AuctionRepository auctionRepository,
                          UserRepository userRepository,
                          BidRepository bidRepository) {
        this.auctionRepository = auctionRepository;
        this.userRepository = userRepository;
        this.bidRepository = bidRepository;
    }

    @Cacheable(value = "auctions")
    public List<AuctionResponse> getAllAuctions() {
        return auctionRepository.findAll().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public List<AuctionResponse> getAllAuctions(String search, String sortBy, String order) {
        List<Auction> auctions;
        
        if (search != null && !search.isEmpty()) {
            auctions = auctionRepository.searchByTitleOrDescription(search);
        } else {
            auctions = auctionRepository.findAll();
        }

        auctions = auctions.stream()
                .sorted((a1, a2) -> {
                    int result = 0;
                    switch (sortBy != null ? sortBy : "endTime") {
                        case "currentBid":
                            result = Double.compare(a1.getCurrentBid(), a2.getCurrentBid());
                            break;
                        case "startingBid":
                            result = Double.compare(a1.getStartingBid(), a2.getStartingBid());
                            break;
                        case "startTime":
                            result = a1.getStartTime().compareTo(a2.getStartTime());
                            break;
                        default:
                            result = a1.getEndTime().compareTo(a2.getEndTime());
                    }
                    return "desc".equals(order) ? -result : result;
                })
                .collect(Collectors.toList());

        return auctions.stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Cacheable(value = "auction", key = "#id")
    public AuctionResponse getAuctionById(Long id) {
        Auction auction = auctionRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Auction not found"));
        return toResponse(auction);
    }

    @CacheEvict(value = {"auctions", "auction"}, allEntries = true)
    public AuctionResponse createAuction(AuctionRequest request, Authentication authentication) {
        // Allow creating auctions without authentication (for demo mode).
        User user = null;
        if (authentication != null && authentication.getName() != null) {
            user = userRepository.findByUsername(authentication.getName()).orElse(null);
        }

        if (request.getEndTime().isBefore(request.getStartTime())) {
            throw new IllegalArgumentException("End time must be after start time");
        }
        if (request.getStartTime().isBefore(Instant.now())) {
            throw new IllegalArgumentException("Start time must be in the future");
        }

        Auction auction = new Auction(
                request.getTitle(),
                request.getDescription(),
                request.getStartTime(),
                request.getEndTime(),
                request.getStartingBid(),
                user
        );
        auction.setImageUrl(request.getImageUrl());
        Auction saved = auctionRepository.save(auction);
        return toResponse(saved);
    }

    private AuctionResponse toResponse(Auction auction) {
        AuctionResponse response = new AuctionResponse();
        response.setId(auction.getId());
        response.setTitle(auction.getTitle());
        response.setDescription(auction.getDescription());
        response.setStartTime(auction.getStartTime());
        response.setEndTime(auction.getEndTime());
        response.setStartingBid(auction.getStartingBid());
        response.setCurrentBid(auction.getCurrentBid());
        response.setImageUrl(auction.getImageUrl());
        response.setCreatedBy(auction.getCreatedBy() != null ? auction.getCreatedBy().getUsername() : null);
        response.setBids(auction.getBids().stream().map(this::toBidResponse).collect(Collectors.toList()));
        return response;
    }

    private BidResponse toBidResponse(Bid bid) {
        BidResponse response = new BidResponse();
        response.setId(bid.getId());
        response.setAmount(bid.getAmount());
        response.setCreatedAt(bid.getCreatedAt());
        response.setBidder(bid.getBidder() != null ? bid.getBidder().getUsername() : null);
        return response;
    }
}
