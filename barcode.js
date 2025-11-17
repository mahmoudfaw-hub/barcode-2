// المتغيرات
let generatedCodes = new Set();
let currentBarcodeNumber = ''; 

// --- 1. دالة حساب رقم التحقق (Check Digit) ---
function calculateCheckDigit(digits) {
    let sum = 0;
    for (let i = 0; i < 12; i++) {
        const digit = parseInt(digits.charAt(i));
        // الأرقام في المواقع الفردية (من اليسار) تضرب في 1
        // الأرقام في المواقع الزوجية (من اليسار) تضرب في 3
        if ((i + 1) % 2 === 0) {
            sum += digit * 3;
        } else {
            sum += digit * 1;
        }
    }
    let remainder = sum % 10;
    return (10 - remainder) % 10;
}

// --- 2. دالة توليد الباركود الفريد (مع تثبيت الرقم الأول على 6) ---
function generateUniqueEAN13() {
    let fullBarcode;
    let attempts = 0;
    const maxAttempts = 100;

    do {
        // نضمن أن الرقم الأول هو 6
        let digits12 = '6'; 
        
        // توليد الـ 11 رقمًا المتبقية عشوائياً (من i=1 حتى 11)
        for (let i = 1; i < 12; i++) {
            digits12 += Math.floor(Math.random() * 10).toString();
        }
        
        // حساب رقم التحقق للـ 12 رقمًا الجديدة
        const checkDigit = calculateCheckDigit(digits12);
        fullBarcode = digits12 + checkDigit.toString();
        attempts++;
        if (attempts >= maxAttempts) {
            console.error("فشل في توليد باركود فريد.");
            break;
        }
    } while (generatedCodes.has(fullBarcode));

    generatedCodes.add(fullBarcode);
    currentBarcodeNumber = fullBarcode;
    return fullBarcode;
}

// --- 3. دالة رسم وتحديث الباركود (استعادة وظيفة الرسم) ---
function generateNewBarcode() {
    const newCode = generateUniqueEAN13();

    // هذا السطر هو الأهم: يستخدم JsBarcode لرسم الـ SVG في العنصر #barcode
    JsBarcode("#barcode", newCode, {
        format: "EAN13",
        displayValue: true, 
        margin: 10
    });
    
    // تحديث رقم الباركود المعروض كنص
    document.getElementById('barcodeNumber').innerText = "الرقم: " + newCode;
    console.log("تم توليد باركود جديد: " + newCode);
}

// --- 4. دالة التحميل (تبقى كما هي) ---
function downloadBarcode() {
    if (!currentBarcodeNumber) {
        alert('الرجاء توليد باركود أولاً!');
        return;
    }

    const svgElement = document.getElementById('barcode');
    // التأكد من أن العنصر SVG موجود ومحتوياته مرسومة
    if (!svgElement || svgElement.children.length === 0) {
        alert('لم يتم رسم الباركود بعد.');
        return;
    }

    // الحصول على رمز الـ SVG كنص
    const svgString = new XMLSerializer().serializeToString(svgElement);
    
    // إنشاء كائن Blob من نص الـ SVG
    const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    
    // إنشاء URL للكائن Blob
    const svgUrl = URL.createObjectURL(svgBlob);
    
    // إنشاء رابط تحميل مؤقت
    const downloadLink = document.createElement('a');
    downloadLink.href = svgUrl;
    downloadLink.download = `barcode_${currentBarcodeNumber}.svg`;
    
    // تشغيل عملية التحميل
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
    
    // تحرير الـ URL الخاص بالـ Blob
    URL.revokeObjectURL(svgUrl);
}

// توليد أول باركود عند تحميل الصفحة
window.onload = generateNewBarcode;