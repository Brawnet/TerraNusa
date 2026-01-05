// --- DATA DARI JSON ---
const addresses = {
    "TerraNusaModule#TerraNusa": "0x5FbDB2315678afecb367f032d93F642f64180aa3",
    "TokenSaleModule#TerraNusa": "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512",
    "TokenSaleModule#TokenSale": "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0"
};

const tokenSaleABI = [
    {
        "inputs": [{ "internalType": "address", "name": "_token", "type": "address" }],
        "stateMutability": "nonpayable",
        "type": "constructor"
    },
    {
        "inputs": [],
        "name": "purchase",
        "outputs": [],
        "stateMutability": "payable",
        "type": "function"
    }
];

// --- LOGIKA DAPP ---
let provider;
let signer;

const connectWalletBtn = document.getElementById("connectWalletBtn");
const walletAddressDisplay = document.getElementById("walletAddress");
const buyTokenBtn = document.getElementById("buyTokenBtn");
const ethAmountInput = document.getElementById("ethAmount");
const statusMessage = document.getElementById("statusMessage");

function showStatus(message, type = "info") {
    const color = type === "danger" ? "#ff4757" : (type === "success" ? "#00ff88" : "#00d4ff");
    statusMessage.style.color = color;
    statusMessage.textContent = message;
}

async function connectWallet() {
    if (typeof window.ethereum !== 'undefined') {
        try {
            provider = new ethers.BrowserProvider(window.ethereum);
            await provider.send("eth_requestAccounts", []);
            signer = await provider.getSigner();
            const address = await signer.getAddress();

            walletAddressDisplay.textContent = "CONNECTED: " + address.substring(0, 6) + "..." + address.substring(38);
            connectWalletBtn.textContent = "CONNECTED";
            connectWalletBtn.style.opacity = "0.5";

            showStatus("Wallet connected successfully.", "success");
        } catch (error) {
            console.error("Error connecting wallet:", error);
            showStatus("Connection failed.", "danger");
        }
    } else {
        showStatus("Please install Rabby Wallet or MetaMask!", "danger");
    }
}

async function buyTokens() {
    const contractAddress = addresses["TokenSaleModule#TokenSale"];
    const ethAmount = ethAmountInput.value;

    if (!signer) {
        showStatus("Please connect wallet first.", "danger");
        return;
    }

    try {
        buyTokenBtn.disabled = true;
        buyTokenBtn.textContent = "PROCESSING...";
        showStatus("Preparing transaction...", "info");

        // Inisialisasi kontrak langsung menggunakan variabel tokenSaleABI
        const tokenSaleContract = new ethers.Contract(contractAddress, tokenSaleABI, signer);

        const tx = await tokenSaleContract.purchase({
            value: ethers.parseEther(ethAmount)
        });

        showStatus("Transaction sent! Waiting for confirmation...", "info");
        await tx.wait();

        showStatus("Tokens purchased successfully!", "success");
    } catch (error) {
        console.error("Error during purchase:", error);
        showStatus("Transaction failed.", "danger");
    } finally {
        buyTokenBtn.textContent = "BUY TOKENS";
        buyTokenBtn.disabled = false;
    }
}

connectWalletBtn.addEventListener("click", connectWallet);
buyTokenBtn.addEventListener("click", buyTokens);