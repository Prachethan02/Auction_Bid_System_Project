package com.bidsmart.service;

import com.bidsmart.dto.BidRequest;
import com.bidsmart.dto.BidResponse;
import com.bidsmart.entity.Auction;
import com.bidsmart.entity.Bid;
import com.bidsmart.entity.User;
import com.bidsmart.repository.AuctionRepository;
import com.bidsmart.repository.BidRepository;
import com.bidsmart.repository.UserRepository;
import com.bidsmart.websocket.BidNotification;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class BidService {

    private final BidRepository bidRepository;
    private final AuctionRepository auctionRepository;
    private final UserRepository userRepository;
    private final SimpMessagingTemplate messagingTemplate;

    public BidService(BidRepository bidRepository,
                      AuctionRepository auctionRepository,
                      UserRepository userRepository,
                      SimpMessagingTemplate messagingTemplate) {
        this.bidRepository = bidRepository;
        this.auctionRepository = auctionRepository;
        this.userRepository = userRepository;
        this.messagingTemplate = messagingTemplate;
    }

    @CacheEvict(value = {"auctions", "auction"}, allEntries = true)
    public BidResponse placeBid(BidRequest request, Authentication authentication) {
        Auction auction = auctionRepository.findById(request.getAuctionId())
                .orElseThrow(() -> new IllegalArgumentException("Auction not found"));

        if (Instant.now().isAfter(auction.getEndTime())) {
            throw new IllegalArgumentException("Cannot bid after auction has ended");
        }

        if (request.getAmount() == null || request.getAmount() <= auction.getCurrentBid()) {
            throw new IllegalArgumentException("Bid must be higher than current bid");
        }

        User user = userRepository.findByUsername(authentication.getName())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        Bid bid = new Bid(request.getAmount(), user, auction);
        auction.setCurrentBid(request.getAmount());
        auction.addBid(bid);

        bidRepository.save(bid);
        auctionRepository.save(auction);

        BidResponse response = toResponse(bid);

        BidNotification notification = new BidNotification();
        notification.setAuctionId(auction.getId());
        notification.setAmount(bid.getAmount());
        notification.setBidder(user.getUsername());
        notification.setTimestamp(bid.getCreatedAt());

        messagingTemplate.convertAndSend("/topic/auctions/" + auction.getId(), notification);

        return response;
    }

    public List<BidResponse> getBidsForAuction(Long auctionId) {
        return bidRepository.findByAuctionIdOrderByCreatedAtAsc(auctionId).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    private BidResponse toResponse(Bid bid) {
        BidResponse response = new BidResponse();
        response.setId(bid.getId());
        response.setAmount(bid.getAmount());
        response.setCreatedAt(bid.getCreatedAt());
        response.setBidder(bid.getBidder() != null ? bid.getBidder().getUsername() : null);
        return response;
    }
}
