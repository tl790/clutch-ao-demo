// The account opening scenarios, in the order the library and the SE Demo home page show them.
(window.DEMO_LIBRARIES = window.DEMO_LIBRARIES || {}).ao = {
  title: 'Account opening', about: 'Open a new membership and accounts online, then the staff side.',
  groups: [
    { title: 'New member', items: [
      { r: 'r1', title: 'Approved instantly', person: 'Stephen Strange', what: 'full journey, from application to online banking', staff: '../story/branch-conversations.html', more: [['Activation Agent', '../story/agent-sent.html'], ['Recommendations', '../story/branch-recommendations.html']] },
      { r: 'r2', title: 'ID check, then approved', person: 'Natasha Romanoff', what: 'takes a photo of the ID and a selfie first', staff: '../story/branch-conversations.html', more: [['Recommendations', '../story/branch-recommendations.html']] },
      { r: 'r4', title: 'Manual review', person: 'Wanda Maximoff', what: 'no account yet, staff review the application and approve it', staff: '../story/branch-review-details.html', more: [['Recommendations', '../story/branch-recommendations.html']] },
      { r: 'r5', title: 'Declined', person: 'Peter Parker', what: 'no account is opened', staff: null }
    ] },
    { title: 'Existing member', items: [
      { r: 'r3b', title: 'Approved instantly', person: 'Tony Stark', what: 'keeps the current membership or opens a new one', staff: '../story/branch-conversations.html', more: [['Activation Agent', '../story/agent-sent.html'], ['Recommendations', '../story/branch-recommendations.html']] },
      { r: 'r6', title: 'Manual review', person: 'Tony Stark', what: 'no account yet, waits for staff', staff: null }
    ] }
  ]
};
