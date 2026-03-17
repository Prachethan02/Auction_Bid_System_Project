package com.bidsmart.controller;

import com.bidsmart.dto.BidRequest;
import com.bidsmart.dto.BidResponse;
import com.bidsmart.service.BidService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bids")
public class BidController {

    private final BidService bidService;

    public BidController(BidService bidService) {
        this.bidService = bidService;
    }

    @PostMapping
    public ResponseEntity<BidResponse> placeBid(@Valid @RequestBody BidRequest request, Authentication authentication) {
        return ResponseEntity.ok(bidService.placeBid(request, authentication));
    }

    @GetMapping("/{auctionId}")
    public ResponseEntity<List<BidResponse>> getBids(@PathVariable Long auctionId) {
        return ResponseEntity.ok(bidService.getBidsForAuction(auctionId));
    }
}
