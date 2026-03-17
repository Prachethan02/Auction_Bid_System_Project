package com.bidsmart.repository;

import com.bidsmart.entity.Auction;
import com.bidsmart.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface AuctionRepository extends JpaRepository<Auction, Long> {
    long countByCreatedBy(User user);
    
    @Query("SELECT a FROM Auction a WHERE LOWER(a.title) LIKE LOWER(CONCAT('%', :search, '%')) OR LOWER(a.description) LIKE LOWER(CONCAT('%', :search, '%'))")
    List<Auction> searchByTitleOrDescription(@Param("search") String search);
}
