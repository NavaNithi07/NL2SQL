import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;

public class AsterixClient {
    public static void main(String[] args) {
        try {
            // AsterixDB REST endpoint
            URL url = new URL("http://localhost:19002/query/service");
            HttpURLConnection conn = (HttpURLConnection) url.openConnection();
            
            // Set up POST request headers
            conn.setRequestMethod("POST");
            conn.setRequestProperty("Content-Type", "application/json; utf-8");
            conn.setRequestProperty("Accept", "application/json");
            conn.setDoOutput(true);
            
            // SQL++ Query Payload
            String sqlPlusPlusQuery = "{\"statement\": \"SELECT region, SUM(sales) AS total_sales FROM sales_data WHERE quarter = \\\"Q4\\\" GROUP BY region;\"}";
            
            // Write payload
            try (OutputStream os = conn.getOutputStream()) {
                byte[] input = sqlPlusPlusQuery.getBytes("utf-8");
                os.write(input, 0, input.length);
            }
            
            // Log response code and verify connectivity
            int code = conn.getResponseCode();
            System.out.println("Response Code: " + code);
            
            if (code == 200) {
                try (BufferedReader br = new BufferedReader(new InputStreamReader(conn.getInputStream(), "utf-8"))) {
                    StringBuilder response = new StringBuilder();
                    String responseLine = null;
                    while ((responseLine = br.readLine()) != null) {
                        response.append(responseLine.trim());
                    }
                    System.out.println("\nQuery Executed Successfully!");
                    System.out.println("Response JSON: \n" + response.toString());
                }
            } else {
                System.err.println("Failed to execute. Is AsterixDB running on localhost:19002?");
            }
            
        } catch (Exception e) {
            e.printStackTrace();
            System.err.println("Error connecting to AsterixDB: Ensure the instance is running on http://localhost:19002");
        }
    }
}
