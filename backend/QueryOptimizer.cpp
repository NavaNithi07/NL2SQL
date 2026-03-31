#include <iostream>
#include <string>
#include <algorithm>

// C++ Program to "optimize" or generate SQL++ from Natural Language
// Compile: g++ QueryOptimizer.cpp -o QueryOptimizer

int main(int argc, char* argv[]) {
    if (argc < 2) {
        std::cerr << "Usage: QueryOptimizer \"natural language query\"" << std::endl;
        return 1;
    }

    std::string input(argv[1]);
    std::string lowerInput = input;
    std::transform(lowerInput.begin(), lowerInput.end(), lowerInput.begin(), ::tolower);

    std::string sqlPlusPlus = "";

    if (lowerInput.find("region") != std::string::npos) {
        sqlPlusPlus = "SELECT region, SUM(sales) AS total_sales FROM sales_data GROUP BY region;";
    } else if (lowerInput.find("product") != std::string::npos || lowerInput.find("top") != std::string::npos) {
        sqlPlusPlus = "SELECT product, SUM(sales) AS revenue FROM sales_data GROUP BY product ORDER BY revenue DESC LIMIT 5;";
    } else if (lowerInput.find("average") != std::string::npos || lowerInput.find("avg") != std::string::npos) {
        sqlPlusPlus = "SELECT AVG(sales) AS avg_order_value FROM sales_data;";
    } else if (lowerInput.find("month") != std::string::npos || lowerInput.find("trend") != std::string::npos) {
        sqlPlusPlus = "SELECT month, SUM(sales) AS sales FROM sales_data GROUP BY month ORDER BY month;";
    } else {
        sqlPlusPlus = "SELECT * FROM sales_data LIMIT 10;";
    }

    // Output the generated SQL++ to stdout
    std::cout << sqlPlusPlus << std::endl;

    return 0;
}
