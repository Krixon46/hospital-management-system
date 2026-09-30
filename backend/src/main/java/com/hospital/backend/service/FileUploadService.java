package com.hospital.backend.service;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

@Service
public class FileUploadService {

    private static final String UPLOAD_DIR = "uploads";

    public String uploadFile(MultipartFile file, String subDir) throws IOException {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("File is empty");
        }

        String originalFilename = file.getOriginalFilename();
        String extension = "";
        if (originalFilename != null && originalFilename.contains(".")) {
            extension = originalFilename.substring(originalFilename.lastIndexOf('.'));
        }

        String uniqueName = UUID.randomUUID().toString() + extension;
        Path dirPath = Paths.get(UPLOAD_DIR, subDir);
        Files.createDirectories(dirPath);

        Path filePath = dirPath.resolve(uniqueName);
        Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

        // Return URL path that the frontend can use
        return "/" + UPLOAD_DIR + "/" + subDir + "/" + uniqueName;
    }

    public String uploadProfilePic(MultipartFile file) throws IOException {
        return uploadFile(file, "profiles");
    }

    public String uploadSignature(MultipartFile file) throws IOException {
        return uploadFile(file, "signatures");
    }
}
