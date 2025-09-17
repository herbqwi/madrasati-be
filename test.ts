import { createTRPCClient, httpBatchLink } from '@trpc/client';
import type { AppRouter } from './src/trpc/router';

const client = createTRPCClient<AppRouter>({
  links: [
    httpBatchLink({
      url: 'http://localhost:4000/trpc',
    }),
  ],
});

async function testAPI() {
  console.log('🧪 Testing Madrasati API...\n');

  try {
    // Test 1: Health check
    console.log('1. Testing health endpoint...');
    const health = await fetch('http://localhost:4000/health');
    const healthData = await health.json();
    console.log('✅ Health check:', healthData);

    // Test 2: Sign up (development only)
    console.log('\n2. Testing user signup...');
    try {
      const signUpResult = await client.auth.signUp.mutate({
        citizenshipId: '987654321',
        password: 'test123',
        role: 'student'
      });
      console.log('✅ Sign up successful:', signUpResult);
    } catch (error: any) {
      console.log('ℹ️ Sign up failed (expected if user exists):', error.message);
    }

    // Test 3: Sign in
    console.log('\n3. Testing user signin...');
    const signInResult = await client.auth.signIn.mutate({
      citizenshipId: '123456789', // Admin user from seed
      password: 'admin123',
      rememberMe: false
    });
    console.log('✅ Sign in successful');

    // Create authenticated client
    const authClient = createTRPCClient<AppRouter>({
      links: [
        httpBatchLink({
          url: 'http://localhost:4000/trpc',
          headers: {
            authorization: `Bearer ${signInResult.accessToken}`,
          },
        }),
      ],
    });

    // Test 4: Get current user
    console.log('\n4. Testing get current user...');
    const me = await authClient.person.getMe.query();
    console.log('✅ Current user:', {
      id: me.id,
      name: me.fullName,
      email: me.email,
      roles: me.rolesCached
    });

    // Test 5: Search persons
    console.log('\n5. Testing search persons...');
    const searchResult = await authClient.person.search.query({
      query: 'admin',
      limit: 10,
      offset: 0
    });
    console.log('✅ Search result:', {
      total: searchResult.total,
      items: searchResult.items.length
    });

    // Test 6: List classes
    console.log('\n6. Testing list classes...');
    const classes = await authClient.class.list.query({
      limit: 10,
      offset: 0
    });
    console.log('✅ Classes found:', classes.total);

    // Test 7: List subjects
    console.log('\n7. Testing list subjects...');
    const subjects = await authClient.subject.list.query({
      limit: 10,
      offset: 0
    });
    console.log('✅ Subjects found:', subjects.total);

    // Test 8: List subject offerings
    console.log('\n8. Testing list subject offerings...');
    const offerings = await authClient.subjectOffering.list.query({
      limit: 10,
      offset: 0
    });
    console.log('✅ Subject offerings found:', offerings.total);

    // Test 9: Get attendance codes
    console.log('\n9. Testing get attendance codes...');
    const attendanceCodes = await authClient.attendance.getCodes.query();
    console.log('✅ Attendance codes:', attendanceCodes.length);

    console.log('\n🎉 All tests passed! The API is working correctly.');
    console.log('\n📚 Available endpoints:');
    console.log('- Authentication: auth.signIn, auth.signUp');
    console.log('- Person Management: person.getMe, person.search, person.assignRole');
    console.log('- Class Management: class.create, class.list, class.addStudent');
    console.log('- Subject Management: subject.create, subject.list');
    console.log('- Subject Offerings: subjectOffering.create, subjectOffering.list');
    console.log('- Attendance: attendance.startSession, attendance.mark');
    console.log('- LMS: lms.post.create, lms.comment.create, lms.lesson.create');

  } catch (error) {
    console.error('❌ Test failed:', error);
    process.exit(1);
  }
}

// Run tests if this file is executed directly
if (import.meta.main) {
  testAPI();
}