// API URL
const API_URL = 'https://api.escuelajs.co/api/v1/products';

// State management
let allProducts = [];
let filteredProducts = [];
let currentPage = 1;
let pageSize = 10;
let currentSort = { field: null, order: null };

// Hàm getAll - Lấy tất cả sản phẩm
async function getAll() {
    try {
        const response = await fetch(API_URL);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const products = await response.json();
        return products;
    } catch (error) {
        console.error('Lỗi khi lấy dữ liệu:', error);
        throw error;
    }
}

// Hàm tìm kiếm sản phẩm theo title
function searchProducts(searchTerm) {
    if (!searchTerm.trim()) {
        filteredProducts = [...allProducts];
    } else {
        const term = searchTerm.toLowerCase();
        filteredProducts = allProducts.filter(product => 
            product.title.toLowerCase().includes(term)
        );
    }
    currentPage = 1; // Reset về trang 1 khi tìm kiếm
    updateDisplay();
}

// Hàm sắp xếp dữ liệu
function sortData(field, order) {
    currentSort = { field, order };
    
    filteredProducts.sort((a, b) => {
        let valueA = a[field];
        let valueB = b[field];
        
        // Xử lý string (title)
        if (typeof valueA === 'string') {
            valueA = valueA.toLowerCase();
            valueB = valueB.toLowerCase();
        }
        
        if (order === 'asc') {
            return valueA > valueB ? 1 : valueA < valueB ? -1 : 0;
        } else {
            return valueA < valueB ? 1 : valueA > valueB ? -1 : 0;
        }
    });
    
    // Highlight active button
    document.querySelectorAll('.btn-sort').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    updateDisplay();
}

// Hàm lấy dữ liệu cho trang hiện tại
function getCurrentPageData() {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return filteredProducts.slice(startIndex, endIndex);
}

// Hàm hiển thị sản phẩm lên bảng
function displayProducts(products) {
    const tbody = document.getElementById('productBody');
    tbody.innerHTML = '';

    if (products.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" style="text-align: center; padding: 50px; font-size: 1.2em;">
                    Không tìm thấy sản phẩm nào!
                </td>
            </tr>
        `;
        return;
    }

    products.forEach(product => {
        const row = document.createElement('tr');
        
        // Tạo HTML cho hình ảnh
        const imagesHTML = product.images.map(imgUrl => 
            `<img src="${imgUrl}" alt="${product.title}">`
        ).join('');

        row.innerHTML = `
            <td>${product.id}</td>
            <td><strong>${product.title}</strong></td>
            <td class="price">$${product.price}</td>
            <td class="description">${product.description}</td>
            <td>
                <span class="category-badge">${product.category.name}</span>
            </td>
            <td>
                <div class="product-images">
                    ${imagesHTML}
                </div>
            </td>
        `;
        
        tbody.appendChild(row);
    });
}

// Hàm cập nhật pagination controls
function updatePaginationControls() {
    const totalPages = Math.ceil(filteredProducts.length / pageSize);
    const paginationInfo = document.getElementById('paginationInfo');
    const pageNumbers = document.getElementById('pageNumbers');
    
    // Update info
    const startItem = (currentPage - 1) * pageSize + 1;
    const endItem = Math.min(currentPage * pageSize, filteredProducts.length);
    paginationInfo.textContent = `Hiển thị ${startItem}-${endItem} / ${filteredProducts.length} sản phẩm`;
    
    // Update buttons state
    document.getElementById('btnFirst').disabled = currentPage === 1;
    document.getElementById('btnPrev').disabled = currentPage === 1;
    document.getElementById('btnNext').disabled = currentPage === totalPages;
    document.getElementById('btnLast').disabled = currentPage === totalPages;
    
    // Generate page numbers
    pageNumbers.innerHTML = '';
    for (let i = 1; i <= totalPages; i++) {
        // Show only nearby pages
        if (i === 1 || i === totalPages || (i >= currentPage - 2 && i <= currentPage + 2)) {
            const pageBtn = document.createElement('button');
            pageBtn.className = 'btn-page' + (i === currentPage ? ' active' : '');
            pageBtn.textContent = i;
            pageBtn.onclick = () => goToPage(i);
            pageNumbers.appendChild(pageBtn);
        } else if (i === currentPage - 3 || i === currentPage + 3) {
            const dots = document.createElement('span');
            dots.textContent = '...';
            dots.style.padding = '0 10px';
            pageNumbers.appendChild(dots);
        }
    }
}

// Hàm chuyển trang
function goToPage(page) {
    const totalPages = Math.ceil(filteredProducts.length / pageSize);
    if (page < 1 || page > totalPages) return;
    currentPage = page;
    updateDisplay();
}

// Hàm cập nhật hiển thị
function updateDisplay() {
    const currentData = getCurrentPageData();
    displayProducts(currentData);
    updatePaginationControls();
}

// Khởi tạo và tải dữ liệu
async function init() {
    const loadingEl = document.getElementById('loading');
    const tableEl = document.getElementById('productTable');
    const paginationEl = document.getElementById('paginationControls');
    
    try {
        // Gọi hàm getAll
        allProducts = await getAll();
        filteredProducts = [...allProducts];
        
        // Hiển thị sản phẩm
        updateDisplay();
        
        // Ẩn loading và hiển thị bảng
        loadingEl.style.display = 'none';
        tableEl.style.display = 'table';
        paginationEl.style.display = 'flex';
        
        // Setup event listeners
        setupEventListeners();
        
        console.log('✅ Đã tải thành công', allProducts.length, 'sản phẩm');
    } catch (error) {
        loadingEl.innerHTML = `
            <div class="error">
                ❌ Không thể tải dữ liệu!<br>
                Vui lòng đảm bảo JSON Server đang chạy trên port 3000.<br>
                Chạy lệnh: <code>npx json-server db.json --port 3000</code>
            </div>
        `;
    }
}

// Setup event listeners
function setupEventListeners() {
    // Search input - onChange
    const searchInput = document.getElementById('searchInput');
    searchInput.addEventListener('input', (e) => {
        searchProducts(e.target.value);
    });
    
    // Page size selector
    const pageSizeSelect = document.getElementById('pageSize');
    pageSizeSelect.addEventListener('change', (e) => {
        pageSize = parseInt(e.target.value);
        currentPage = 1;
        updateDisplay();
    });
    
    // Pagination buttons
    document.getElementById('btnFirst').addEventListener('click', () => goToPage(1));
    document.getElementById('btnPrev').addEventListener('click', () => goToPage(currentPage - 1));
    document.getElementById('btnNext').addEventListener('click', () => goToPage(currentPage + 1));
    document.getElementById('btnLast').addEventListener('click', () => {
        const totalPages = Math.ceil(filteredProducts.length / pageSize);
        goToPage(totalPages);
    });
}

// Chạy khi trang web được tải
document.addEventListener('DOMContentLoaded', init);
