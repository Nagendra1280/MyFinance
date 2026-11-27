package com.myfinance.service;

import com.google.zxing.BarcodeFormat;
import com.google.zxing.EncodeHintType;
import com.google.zxing.client.j2se.MatrixToImageWriter;
import com.google.zxing.common.BitMatrix;
import com.google.zxing.qrcode.QRCodeWriter;
import com.myfinance.dto.CreateOrderRequest;
import com.myfinance.dto.QrPaymentRequest;
import com.myfinance.dto.VerifyPaymentRequest;
import com.myfinance.entity.Transaction;
import com.myfinance.entity.User;
import com.myfinance.repository.TransactionRepository;
import com.myfinance.repository.UserRepository;
import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.math.BigDecimal;
import java.util.Base64;
import java.util.HashMap;
import java.util.Map;
import javax.imageio.ImageIO;

@Service
public class PaymentService {

    @Autowired private TransactionRepository txRepo;
    @Autowired private UserRepository userRepo;

    @Value("${razorpay.key.id}")
    private String razorpayKeyId;

    @Value("${razorpay.key.secret}")
    private String razorpayKeySecret;

    // ─── Create Razorpay Order ────────────────────────────────────────────
    public Map<String, Object> createOrder(Long userId, CreateOrderRequest req) {
        try {
            RazorpayClient client = new RazorpayClient(razorpayKeyId, razorpayKeySecret);
            JSONObject options = new JSONObject();
            // Amount in paise
            options.put("amount", req.getAmount().multiply(BigDecimal.valueOf(100)).intValue());
            options.put("currency", req.getCurrency() != null ? req.getCurrency() : "INR");
            options.put("receipt", "rcpt_" + userId + "_" + System.currentTimeMillis());

            JSONObject notes = new JSONObject();
            notes.put("userId", userId.toString());
            if (req.getNotes() != null) req.getNotes().forEach(notes::put);
            options.put("notes", notes);

            Order order = client.orders.create(options);

            Map<String, Object> result = new HashMap<>();
            result.put("orderId", order.get("id"));
            result.put("amount", order.get("amount"));
            result.put("currency", order.get("currency"));
            result.put("keyId", razorpayKeyId);
            return result;
        } catch (Exception e) {
            throw new RuntimeException("Failed to create Razorpay order: " + e.getMessage());
        }
    }

    // ─── Verify Razorpay Signature ────────────────────────────────────────
    public Transaction verifyPayment(Long userId, VerifyPaymentRequest req) {
        try {
            // HMAC-SHA256 signature verification
            String payload = req.getRazorpayOrderId() + "|" + req.getRazorpayPaymentId();
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(razorpayKeySecret.getBytes("UTF-8"), "HmacSHA256"));
            byte[] digest = mac.doFinal(payload.getBytes("UTF-8"));
            StringBuilder hexBuilder = new StringBuilder();
            for (byte b : digest) hexBuilder.append(String.format("%02x", b));
            String expected = hexBuilder.toString();

            if (!expected.equals(req.getRazorpaySignature())) {
                throw new IllegalArgumentException("Payment signature verification failed");
            }

            User user = userRepo.findById(userId).orElseThrow();
            Transaction tx = new Transaction();
            tx.setUser(user);
            tx.setType(Transaction.Type.DEBIT);
            tx.setAmount(req.getAmount() != null ? req.getAmount() : BigDecimal.ZERO);
            tx.setDescription(req.getDescription() != null ? req.getDescription() : "Razorpay Payment");
            tx.setCategory(req.getCategory() != null ? req.getCategory() : "Payment");
            tx.setPaymentMethod("Razorpay");
            tx.setStatus(Transaction.Status.SUCCESS);
            tx.setRazorpayOrderId(req.getRazorpayOrderId());
            tx.setRazorpayPaymentId(req.getRazorpayPaymentId());
            return txRepo.save(tx);
        } catch (IllegalArgumentException e) {
            throw e;
        } catch (Exception e) {
            throw new RuntimeException("Payment verification failed: " + e.getMessage());
        }
    }

    // ─── Generate QR Code Data URL ────────────────────────────────────────
    public Map<String, String> getQrData(Long userId) {
        User user = userRepo.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));
        String upiString = "upi://pay?pa=" + user.getUpiId()
                + "&pn=" + user.getName().replace(" ", "%20") + "&cu=INR";
        try {
            QRCodeWriter writer = new QRCodeWriter();
            Map<EncodeHintType, Object> hints = new HashMap<>();
            hints.put(EncodeHintType.MARGIN, 2);
            hints.put(EncodeHintType.CHARACTER_SET, "UTF-8");
            BitMatrix matrix = writer.encode(upiString, BarcodeFormat.QR_CODE, 256, 256, hints);
            BufferedImage image = MatrixToImageWriter.toBufferedImage(matrix);
            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            ImageIO.write(image, "PNG", baos);
            String base64 = Base64.getEncoder().encodeToString(baos.toByteArray());
            String dataUrl = "data:image/png;base64," + base64;

            Map<String, String> result = new HashMap<>();
            result.put("qrDataUrl", dataUrl);
            result.put("upiId", user.getUpiId());
            result.put("userName", user.getName());
            result.put("upiString", upiString);
            return result;
        } catch (Exception e) {
            throw new RuntimeException("Failed to generate QR code: " + e.getMessage());
        }
    }

    // ─── Simulate QR Incoming Payment ────────────────────────────────────
    public Transaction simulateQrPayment(Long userId, QrPaymentRequest req) {
        if (req.getAmount() == null || req.getAmount().compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Valid amount is required");
        }
        User user = userRepo.findById(userId).orElseThrow();
        Transaction tx = new Transaction();
        tx.setUser(user);
        tx.setType(Transaction.Type.CREDIT);
        tx.setAmount(req.getAmount());
        tx.setDescription("Received from " + req.getSenderName() + " via QR");
        tx.setCategory("UPI");
        tx.setPaymentMethod("QR Code");
        tx.setStatus(Transaction.Status.SUCCESS);
        return txRepo.save(tx);
    }
}
