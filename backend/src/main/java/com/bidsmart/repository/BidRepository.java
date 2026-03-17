package com.bidsmart.repository;

import com.bidsmart.entity.Bid;
import com.bidsmart.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface BidRepository extends JpaRepository<Bid, Long> {
    List<Bid> findByAuctionIdOrderByCreatedAtAsc(Long auctionId);
    long countByBidder(User user);
}
