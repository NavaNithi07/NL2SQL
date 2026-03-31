#include <iostream>
#include <string>
#include <curl/curl.h>

// Note: Requires libcurl. Compile with: g++ AsterixClient.cpp -lcurl -o asterix_client_cpp

size_t WriteCallback(void* contents, size_t size, size_t nmemb, void* userp) {
    ((std::string*)userp)->append((char*)contents, size * nmemb);
    return size * nmemb;
}

int main() {
    CURL* curl;
    CURLcode res;
    std::string readBuffer;

    curl_global_init(CURL_GLOBAL_DEFAULT);
    curl = curl_easy_init();
    
    if(curl) {
        std::cout << "Connecting to local AsterixDB instance..." << std::endl;
        curl_easy_setopt(curl, CURLOPT_URL, "http://localhost:19002/query/service");
        
        struct curl_slist* headers = NULL;
        headers = curl_slist_append(headers, "Content-Type: application/json");
        curl_easy_setopt(curl, CURLOPT_HTTPHEADER, headers);

        std::string jsonPayload = "{\"statement\": \"SELECT region, SUM(sales) AS total_sales FROM sales_data GROUP BY region;\"}";
        curl_easy_setopt(curl, CURLOPT_POSTFIELDS, jsonPayload.c_str());

        // Write callback to capture response
        curl_easy_setopt(curl, CURLOPT_WRITEFUNCTION, WriteCallback);
        curl_easy_setopt(curl, CURLOPT_WRITEDATA, &readBuffer);

        res = curl_easy_perform(curl);
        
        if(res != CURLE_OK) {
            std::cerr << "curl_easy_perform() failed: " << curl_easy_strerror(res) << "\n";
            std::cerr << "Ensure AsterixDB is running on localhost:19002\n";
        } else {
            std::cout << "\nQuery Executed Successfully!\n" << "Response from AsterixDB:\n" << readBuffer << std::endl;
        }

        curl_slist_free_all(headers);
        curl_easy_cleanup(curl);
    }
    
    curl_global_cleanup();
    return 0;
}
