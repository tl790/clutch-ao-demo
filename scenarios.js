// The account opening scenarios, in the order the library and the SE Demo home page show them.
// recorded = the online side was recorded in one piece (capture/online.sh) instead of built on the November version.
// staff = where staff open the accounts themselves, a flow of its own; after = what staff see once the online application is in, where the online side ends.
(window.DEMO_LIBRARIES = window.DEMO_LIBRARIES || {}).ao = {
  title: 'Account opening', about: 'Open a new membership and accounts online, or in the branch by staff.',
  groups: [
    { title: 'New member', items: [
      { r: 'r1', title: 'Approved instantly', person: 'Stephen Strange', what: 'full journey, from application to online banking', staff: '../branch/01-applicants.html', after: '../after/01-applications.html', more: [['Staff view of this application', '../after/01-applications.html'], ['Activation Agent', '../story/agent-sent.html'], ['Recommendations', '../story/branch-recommendations.html']] },
      { r: 'r2', title: 'ID check, then approved', person: 'Natasha Romanoff', what: 'takes a photo of the ID and a selfie first', staff: '../branch/01-applicants.html', after: '../after/01-applications.html', more: [['Staff view of this application', '../after/01-applications.html'], ['Recommendations', '../story/branch-recommendations.html']] },
      { r: 'r4', title: 'Manual review', person: 'Wanda Maximoff', what: 'no account yet, staff review the application and approve it', staff: '../branch/01-applicants.html', after: '../after/01-applications.html', more: [['Staff view of this application', '../after/01-applications.html'], ['Recommendations', '../story/branch-recommendations.html']] },
      { r: 'r5', title: 'Declined', person: 'Peter Parker', what: 'no account is opened, staff see the reasons', staff: '../branch/01-applicants.html', after: '../after/01-applications.html', more: [['Staff view of this application', '../after/01-applications.html'], ['Recommendations', '../story/branch-recommendations.html']] }
    ] },
    { title: 'Youth', items: [
      { r: 'r7', title: 'Youth account', person: 'Cassie Lang', what: 'age 15, opened with a parent, Scott Lang, as guardian; youth bundles and card designs', share: { name: 'Kid\'s Club Savings', min: 5 }, recorded: true, staff: '../branch/01-applicants.html', after: '../after/01-applications.html', more: [['Staff view of this application', '../after/01-applications.html'], ['Recommendations', '../story/branch-recommendations.html']] }
    ] },
    { title: 'Business', items: [
      { r: 'r8', title: 'Business account', person: 'Tony Stark', what: 'opens accounts for Stark Industries LLC with co-owner Pepper Potts', recorded: true, staff: '../branch/01-applicants.html', after: '../after/01-applications.html', more: [['Staff view of this application', '../after/01-applications.html'], ['Recommendations', '../story/branch-recommendations.html']] }
    ] },
    { title: 'Existing member', items: [
      { r: 'r3b', title: 'Approved instantly', person: 'Tony Stark', what: 'keeps the current membership or opens a new one', staff: '../branch/01-find.html', after: '../after/01-applications.html', more: [['Staff view of this application', '../after/01-applications.html'], ['Activation Agent', '../story/agent-sent.html'], ['Recommendations', '../story/branch-recommendations.html']] },
      { r: 'r6', title: 'Manual review', person: 'Tony Stark', what: 'no account yet, staff review the application and approve it', staff: '../branch/01-find.html', after: '../after/01-applications.html', more: [['Staff view of this application', '../after/01-applications.html'], ['Recommendations', '../story/branch-recommendations.html']] }
    ] },
    // Joining and borrowing in one story: a category of its own on the home page, not an account opening one.
    { title: 'Full walkthrough', combined: true, items: [
      { r: 'r9', title: 'Accounts, then a credit card', person: 'Tony Stark', what: 'joins, takes a credit card right away and sees it all in online banking', recorded: true, next: ['card-after-accounts', 'card'], staff: '../branch/01-applicants.html', after: '../after/01-applications.html', more: [['Staff view of this application', '../after/01-applications.html'], ['Recommendations', '../story/branch-recommendations.html']] }
    ] }
  ]
};
