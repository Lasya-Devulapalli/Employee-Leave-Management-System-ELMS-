package com.elms.EmployeeLeaveManagement.controller;

import com.elms.EmployeeLeaveManagement.service.FileStorageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.Map;

@RestController
@RequestMapping("/api/files")
@CrossOrigin(origins = "http://localhost:3000")
public class FileController {

    @Autowired
    private FileStorageService fileStorageService;

    // POST /api/files/upload
    @PostMapping("/upload")
    public ResponseEntity<?> uploadFile(@RequestParam("file") MultipartFile file, jakarta.servlet.http.HttpSession session) {
        try {
            String fileName = fileStorageService.storeFile(file);
            session.setAttribute("upload:" + fileName, true);
            return ResponseEntity.ok(Map.of(
                    "fileName",     fileName,
                    "originalName", file.getOriginalFilename(),
                    "size",         file.getSize()
            ));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // GET /api/files/{fileName}
    @GetMapping("/{fileName:.+}")
    public ResponseEntity<byte[]> downloadFile(@PathVariable String fileName) {
        try {
            // Decode URL-encoded filename (handles %20 spaces etc.)
            if (!fileName.matches("[A-Za-z0-9_.-]+") || fileName.startsWith(".")) return ResponseEntity.badRequest().build();
            String decodedFileName = fileName;
            byte[] data = fileStorageService.loadFile(decodedFileName);

            // Detect content type from extension
            String lower = decodedFileName.toLowerCase();
            String contentType = lower.endsWith(".pdf")  ? "application/pdf"
                    : lower.endsWith(".png")  ? "image/png"
                    : lower.endsWith(".jpg")  ? "image/jpeg"
                    : lower.endsWith(".jpeg") ? "image/jpeg"
                    : "application/octet-stream";

            return ResponseEntity.ok()
                    .contentType(MediaType.parseMediaType(contentType))
                    .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + decodedFileName + "\"")
                    .body(data);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
}
