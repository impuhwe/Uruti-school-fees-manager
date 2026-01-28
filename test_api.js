const fetch = require('node-fetch');

const BASE_URL = 'http://localhost:5000';

async function testAPI() {
  try {
    console.log('Testing API endpoints...\n');

    // Test 1: Add a student
    console.log('1. Adding a student...');
    const studentResponse = await fetch(`${BASE_URL}/students`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        full_name: 'Test Student',
        student_id: 'TEST001',
        grade: 'Grade 10'
      })
    });
    const student = await studentResponse.json();
    console.log('Student added:', student);

    // Test 2: Get students (should show status as Unpaid)
    console.log('\n2. Getting students...');
    const studentsResponse = await fetch(`${BASE_URL}/students`);
    const students = await studentsResponse.json();
    console.log('Students:', students);

    // Test 3: Add a payment
    console.log('\n3. Adding a payment...');
    const paymentResponse = await fetch(`${BASE_URL}/payments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        student_id: 'TEST001',
        term: 'Term 1',
        amount: 60000
      })
    });
    const payment = await paymentResponse.json();
    console.log('Payment added:', payment);

    // Test 4: Get students again (should show status as Partially Paid)
    console.log('\n4. Getting students after payment...');
    const studentsAfterPayment = await fetch(`${BASE_URL}/students`);
    const studentsData = await studentsAfterPayment.json();
    console.log('Students after payment:', studentsData);

    // Test 5: Add another payment to make it Paid
    console.log('\n5. Adding another payment to make it Paid...');
    const payment2Response = await fetch(`${BASE_URL}/payments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        student_id: 'TEST001',
        term: 'Term 2',
        amount: 70000
      })
    });
    const payment2 = await payment2Response.json();
    console.log('Second payment added:', payment2);

    // Test 6: Get students again (should show status as Paid)
    console.log('\n6. Getting students after second payment...');
    const studentsAfterPayment2 = await fetch(`${BASE_URL}/students`);
    const studentsData2 = await studentsAfterPayment2.json();
    console.log('Students after second payment:', studentsData2);

  } catch (error) {
    console.error('Error testing API:', error);
  }
}

testAPI(); 