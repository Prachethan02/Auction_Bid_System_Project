package com.bidsmart.controller;

import com.bidsmart.dto.AuctionRequest;
import com.bidsmart.dto.AuctionResponse;
import com.bidsmart.service.AuctionService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/auctions")
public class AuctionController {

    private final AuctionService auctionService;

    public AuctionController(AuctionService auctionService) {
        this.auctionService = auctionService;
    }

    @GetMapping
    public ResponseEntity<List<AuctionResponse>> listAuctions(
            @RequestParam(required = false) String search,
            @RequestParam(required = false, defaultValue = "endTime") String sortBy,
            @RequestParam(required = false, defaultValue = "asc") String order) {
        return ResponseEntity.ok(auctionService.getAllAuctions(search, sortBy, order));
    }

    @GetMapping("/{id}")
    public ResponseEntity<AuctionResponse> getAuction(@PathVariable Long id) {
        return ResponseEntity.ok(auctionService.getAuctionById(id));
    }

    @PostMapping
    public ResponseEntity<AuctionResponse> createAuction(@Valid @RequestBody AuctionRequest request, Authentication authentication) {
        return ResponseEntity.ok(auctionService.createAuction(request, authentication));
    }
}
