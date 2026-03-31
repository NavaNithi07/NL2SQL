import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpHandler;
import com.sun.net.httpserver.HttpServer;

import java.io.BufferedReader;
import java.io.File;
import java.io.IOException;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.InetSocketAddress;
import java.net.URL;
import java.util.concurrent.Executors;

public class AsterixServer {
    public static void main(String[] args) throws Exception {
        HttpServer server = HttpServer.create(new InetSocketAddress(8080), 0);
        server.createContext("/api/query", new QueryHandler());
        server.setExecutor(Executors.newFixedThreadPool(5)); // Create a default executor
        server.start();
        System.out.println("Java Backend Server is listening on port 8080");
        System.out.println("Connected dynamically to AsterixDB endpoints.");
        System.out.println("Utilizing C++ QueryOptimizer and C DataFormatter capabilities when compiled.");
    }

    static class QueryHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            // Apply CORS
            exchange.getResponseHeaders().add("Access-Control-Allow-Origin", "*");
            exchange.getResponseHeaders().add("Access-Control-Allow-Headers", "origin, content-type, accept, authorization");
            exchange.getResponseHeaders().add("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS, HEAD");
            
            if ("OPTIONS".equals(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }

            if ("POST".equals(exchange.getRequestMethod())) {
                // Read incoming JSON
                BufferedReader in = new BufferedReader(new InputStreamReader(exchange.getRequestBody()));
                StringBuilder requestBody = new StringBuilder();
                String line;
                while ((line = in.readLine()) != null) {
                    requestBody.append(line);
                }

                String statement = extractStatement(requestBody.toString());
                String sqlPlusPlus = statement;

                // 1. C++ Optimization Step (Attempt to execute QueryOptimizer if compiled)
                try {
                    File f = new File("QueryOptimizer.exe"); // For Windows, adjust for Linux (.exe / .out)
                    if (f.exists()) {
                        System.out.println("Executing C++ QueryOptimizer module...");
                        ProcessBuilder pb = new ProcessBuilder("./QueryOptimizer", statement);
                        Process process = pb.start();
                        BufferedReader reader = new BufferedReader(new InputStreamReader(process.getInputStream()));
                        sqlPlusPlus = reader.readLine(); 
                        process.waitFor();
                    }
                } catch (Exception e) {
                   System.out.println("C++ Optimizer not executing natively, falling back to Java."); 
                }

                // 2. Execute SQL++ on AsterixDB
                String asterixResponse = executeOnAsterixDB(sqlPlusPlus);

                // 3. C Formatting Step (Attempt to execute DataFormatter if compiled)
                String formattedResponse = asterixResponse;
                try {
                    File f = new File("DataFormatter.exe");
                    if (f.exists()) {
                         System.out.println("Executing C DataFormatter module...");
                         ProcessBuilder pb = new ProcessBuilder("./DataFormatter");
                         Process process = pb.start();
                         OutputStream os = process.getOutputStream();
                         os.write(asterixResponse.getBytes());
                         os.flush();
                         os.close();
                         
                         BufferedReader reader = new BufferedReader(new InputStreamReader(process.getInputStream()));
                         StringBuilder cOutput = new StringBuilder();
                         String cLine;
                         while ((cLine = reader.readLine()) != null) {
                             cOutput.append(cLine).append("\n");
                         }
                         process.waitFor();
                         formattedResponse = cOutput.toString();
                    } else {
                        // Minimal basic formatting if C program isn't compiled
                        formattedResponse = asterixResponse.replace("\"results\":", "\"processed_by_java\": true, \"results\":");  
                    }
                } catch (Exception e) {
                     System.out.println("C DataFormatter not executing natively, falling back to Java."); 
                     formattedResponse = asterixResponse.replace("\"results\":", "\"processed_by_java\": true, \"results\":");
                }

                // Send back response
                byte[] responseBytes = formattedResponse.getBytes();
                exchange.getResponseHeaders().set("Content-Type", "application/json");
                exchange.sendResponseHeaders(200, responseBytes.length);
                OutputStream os = exchange.getResponseBody();
                os.write(responseBytes);
                os.close();
            } else {
                exchange.sendResponseHeaders(405, -1);// 405 Method Not Allowed
            }
        }

        private String extractStatement(String json) {
            String search = "\"statement\":\"";
            int start = json.indexOf(search);
            if(start != -1) {
                int end = json.indexOf("\"", start + search.length());
                if (end != -1) return json.substring(start + search.length(), end);
            }
            return json; // Fallback
        }

        private String executeOnAsterixDB(String sqlPlusPlus) {
             try {
                 URL url = new URL("http://localhost:19002/query/service");
                 HttpURLConnection conn = (HttpURLConnection) url.openConnection();
                 conn.setRequestMethod("POST");
                 conn.setRequestProperty("Content-Type", "application/json; utf-8");
                 conn.setRequestProperty("Accept", "application/json");
                 conn.setDoOutput(true);
                 
                 String payload = "{\"statement\": \"" + sqlPlusPlus.replace("\"", "\\\"") + "\"}";
                 
                 try (OutputStream os = conn.getOutputStream()) {
                     byte[] input = payload.getBytes("utf-8");
                     os.write(input, 0, input.length);
                 }
                 
                 if (conn.getResponseCode() == 200) {
                     try (BufferedReader br = new BufferedReader(new InputStreamReader(conn.getInputStream(), "utf-8"))) {
                         StringBuilder response = new StringBuilder();
                         String responseLine = null;
                         while ((responseLine = br.readLine()) != null) {
                             response.append(responseLine.trim());
                         }
                         return response.toString();
                     }
                 } else {
                     return "{\"error\": \"AsterixDB " + conn.getResponseCode() + " Error\"}";
                 }
             } catch (Exception e) {
                 return "{\"error\": \"Failed to connect to AsterixDB at http://localhost:19002\"}";
             }
        }
    }
}
