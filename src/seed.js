import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from './db.js';

import User from './models/User.js';
import Consultancy from './models/Consultancy.js';
import Client from './models/Client.js';
import Project from './models/Project.js';
import Report from './models/Report.js';
import Recommendation from './models/Recommendation.js';
import Invoice from './models/Invoice.js';
import Document from './models/Document.js';
import Message from './models/Message.js';
import Invite from './models/Invite.js';
import Service from './models/Service.js';
import Offer from './models/Offer.js';

async function seed() {
  await connectDB();
  console.log('🌱 Seeding database...\n');

  // ── Clear all collections ───────────────────────────────────────────────
  await Promise.all([
    User.deleteMany({}),
    Consultancy.deleteMany({}),
    Client.deleteMany({}),
    Project.deleteMany({}),
    Report.deleteMany({}),
    Recommendation.deleteMany({}),
    Invoice.deleteMany({}),
    Document.deleteMany({}),
    Message.deleteMany({}),
    Invite.deleteMany({}),
    Service.deleteMany({}),
    Offer.deleteMany({}),
  ]);
  console.log('✓ Cleared all collections');

  // ── Consultancies ───────────────────────────────────────────────────────
  const [alphaConsultancy, betaConsultancy] = await Consultancy.create([
    {
      companyName: 'Alpha Strategy Group',
      industry: 'Management Consulting',
      specialisms: ['Digital Transformation', 'Operational Efficiency', 'Change Management'],
    },
    {
      companyName: 'Beta Advisory',
      industry: 'Financial Consulting',
      specialisms: ['M&A', 'Risk Management', 'Restructuring'],
    },
  ]);
  console.log('✓ Created consultancies');

  // ── Consultancy users ───────────────────────────────────────────────────
  const [alice, bob, carol] = await User.create([
    {
      clerkId: 'clerk_seed_alice',
      email: 'alice@alphastrategy.com',
      name: 'Alice Chambers',
      role: 'consultancy',
      consultancyId: alphaConsultancy._id,
    },
    {
      clerkId: 'clerk_seed_bob',
      email: 'bob@alphastrategy.com',
      name: 'Bob Tanner',
      role: 'consultancy',
      consultancyId: alphaConsultancy._id,
    },
    {
      clerkId: 'clerk_seed_carol',
      email: 'carol@betaadvisory.com',
      name: 'Carol Voss',
      role: 'consultancy',
      consultancyId: betaConsultancy._id,
    },
  ]);
  console.log('✓ Created consultancy users');

  // ── Clients ─────────────────────────────────────────────────────────────
  const [techCorp, retailCo, finServCo] = await Client.create([
    {
      consultancyId: alphaConsultancy._id,
      companyName: 'TechCorp Ltd',
      status: 'active',
      onboardedAt: new Date('2024-03-01'),
    },
    {
      consultancyId: alphaConsultancy._id,
      companyName: 'RetailCo GmbH',
      status: 'active',
      onboardedAt: new Date('2024-06-15'),
    },
    {
      consultancyId: betaConsultancy._id,
      companyName: 'FinServ AG',
      status: 'active',
      onboardedAt: new Date('2024-09-01'),
    },
  ]);
  console.log('✓ Created clients');

  // ── Client users ────────────────────────────────────────────────────────
  const [dan, eve, frank] = await User.create([
    {
      clerkId: 'clerk_seed_dan',
      email: 'dan@techcorp.com',
      name: 'Dan Müller',
      role: 'client',
      clientId: techCorp._id,
    },
    {
      clerkId: 'clerk_seed_eve',
      email: 'eve@techcorp.com',
      name: 'Eve Fischer',
      role: 'client',
      clientId: techCorp._id,
    },
    {
      clerkId: 'clerk_seed_frank',
      email: 'frank@retailco.com',
      name: 'Frank Weber',
      role: 'client',
      clientId: retailCo._id,
    },
  ]);
  console.log('✓ Created client users');

  // ── Admin user ──────────────────────────────────────────────────────────
  await User.create({
    clerkId: 'clerk_seed_admin',
    email: 'admin@platform.com',
    name: 'Platform Admin',
    role: 'admin',
  });
  console.log('✓ Created admin user');

  // ── Services ─────────────────────────────────────────────────────────────
  const [strategyReport, workshopService, auditService, roadmapDoc] = await Service.create([
    {
      consultancyId: alphaConsultancy._id,
      type: 'report',
      name: 'Strategic Assessment Report',
      description: 'Comprehensive analysis of current strategy and market positioning.',
      defaultUnitPrice: 4500,
      currency: 'EUR',
    },
    {
      consultancyId: alphaConsultancy._id,
      type: 'service',
      name: 'Executive Workshop',
      description: 'Full-day facilitated workshop with senior leadership team.',
      defaultUnitPrice: 3000,
      currency: 'EUR',
    },
    {
      consultancyId: alphaConsultancy._id,
      type: 'recommendation',
      name: 'Process Audit & Recommendations',
      description: 'End-to-end process review with prioritised recommendations.',
      defaultUnitPrice: 2800,
      currency: 'EUR',
    },
    {
      consultancyId: alphaConsultancy._id,
      type: 'document',
      name: 'Digital Roadmap Document',
      description: 'Detailed 12-month digital transformation roadmap.',
      defaultUnitPrice: 1500,
      currency: 'EUR',
    },
  ]);
  console.log('✓ Created services');

  // ── Offers ───────────────────────────────────────────────────────────────
  const offer1Items = [
    {
      serviceId: strategyReport._id,
      type: 'report',
      serviceName: strategyReport.name,
      description: strategyReport.description,
      quantity: 1,
      unitPrice: 4500,
      subtotal: 4500,
    },
    {
      serviceId: workshopService._id,
      type: 'service',
      serviceName: workshopService.name,
      description: workshopService.description,
      quantity: 2,
      unitPrice: 3000,
      subtotal: 6000,
    },
    {
      serviceId: roadmapDoc._id,
      type: 'document',
      serviceName: roadmapDoc.name,
      description: roadmapDoc.description,
      quantity: 1,
      unitPrice: 1500,
      subtotal: 1500,
    },
  ];

  const offer2Items = [
    {
      serviceId: auditService._id,
      type: 'recommendation',
      serviceName: auditService.name,
      description: auditService.description,
      quantity: 1,
      unitPrice: 2800,
      subtotal: 2800,
    },
    {
      serviceId: workshopService._id,
      type: 'service',
      serviceName: workshopService.name,
      description: workshopService.description,
      quantity: 1,
      unitPrice: 3000,
      subtotal: 3000,
    },
  ];

  const [acceptedOffer, pendingOffer] = await Offer.create([
    {
      consultancyId: alphaConsultancy._id,
      clientId: techCorp._id,
      title: 'Digital Transformation Engagement — TechCorp 2024',
      items: offer1Items,
      totalAmount: 12000,
      currency: 'EUR',
      status: 'accepted',
      validUntil: new Date('2025-03-01'),
      notes: 'Pricing valid for Q1 2025. Travel expenses billed separately.',
    },
    {
      consultancyId: alphaConsultancy._id,
      clientId: retailCo._id,
      title: 'Operational Efficiency Review — RetailCo',
      items: offer2Items,
      totalAmount: 5800,
      currency: 'EUR',
      status: 'sent',
      validUntil: new Date('2025-04-01'),
    },
  ]);
  console.log('✓ Created offers');

  // ── Projects ─────────────────────────────────────────────────────────────
  const [project1, project2] = await Project.create([
    {
      consultancyId: alphaConsultancy._id,
      clientId: techCorp._id,
      title: 'Digital Transformation Engagement — TechCorp 2024',
      status: 'active',
      startDate: new Date('2024-10-01'),
      endDate: new Date('2025-03-31'),
    },
    {
      consultancyId: alphaConsultancy._id,
      clientId: retailCo._id,
      title: 'Supply Chain Optimisation',
      status: 'draft',
      startDate: new Date('2025-02-01'),
    },
  ]);

  // Link accepted offer to project
  await Offer.findByIdAndUpdate(acceptedOffer._id, { projectId: project1._id });
  console.log('✓ Created projects');

  // ── Reports ──────────────────────────────────────────────────────────────
  await Report.create([
    {
      projectId: project1._id,
      authorId: alice._id,
      title: 'Current State Assessment',
      content: 'This report outlines the current digital maturity of TechCorp across five dimensions: infrastructure, data, processes, talent, and culture. Key findings indicate strong infrastructure foundations but significant gaps in data governance and cross-functional alignment.',
      status: 'published',
      publishedAt: new Date('2024-11-15'),
    },
    {
      projectId: project1._id,
      authorId: bob._id,
      title: 'Target State Architecture',
      content: 'Draft of the proposed target state architecture for TechCorp\'s digital platform. Covers cloud migration strategy, API-first integration layer, and data mesh implementation.',
      status: 'draft',
    },
  ]);
  console.log('✓ Created reports');

  // ── Recommendations ───────────────────────────────────────────────────────
  await Recommendation.create([
    {
      projectId: project1._id,
      authorId: alice._id,
      title: 'Establish a Data Governance Council',
      body: 'Form a cross-functional council with representation from IT, Finance, and Operations to own data quality standards and resolve conflicts. Recommended to launch within 60 days.',
      priority: 'high',
      status: 'accepted',
    },
    {
      projectId: project1._id,
      authorId: alice._id,
      title: 'Migrate legacy ERP to cloud-hosted instance',
      body: 'Current on-premise ERP is a bottleneck for real-time reporting. Migration to a cloud-hosted instance would reduce maintenance cost by ~30% and enable API integrations.',
      priority: 'high',
      status: 'open',
    },
    {
      projectId: project1._id,
      authorId: bob._id,
      title: 'Introduce agile delivery practices in IT',
      body: 'IT currently operates in waterfall. Transitioning to 2-week sprints with a dedicated product owner would improve delivery speed and stakeholder visibility.',
      priority: 'medium',
      status: 'open',
    },
    {
      projectId: project1._id,
      authorId: alice._id,
      title: 'Consolidate 4 CRM tools into one platform',
      body: 'Sales, Marketing, Support, and Field teams each use different CRM tools, creating data silos. Consolidating onto a single platform would reduce licence costs and improve customer insight.',
      priority: 'medium',
      status: 'dismissed',
    },
  ]);
  console.log('✓ Created recommendations');

  // ── Invoices ──────────────────────────────────────────────────────────────
  await Invoice.create([
    {
      projectId: project1._id,
      clientId: techCorp._id,
      amount: 4000,
      currency: 'EUR',
      status: 'paid',
      dueDate: new Date('2024-11-01'),
    },
    {
      projectId: project1._id,
      clientId: techCorp._id,
      amount: 4000,
      currency: 'EUR',
      status: 'sent',
      dueDate: new Date('2025-01-31'),
    },
    {
      projectId: project1._id,
      clientId: techCorp._id,
      amount: 4000,
      currency: 'EUR',
      status: 'draft',
      dueDate: new Date('2025-03-31'),
    },
  ]);
  console.log('✓ Created invoices');

  // ── Documents ─────────────────────────────────────────────────────────────
  await Document.create([
    {
      projectId: project1._id,
      uploadedBy: alice._id,
      name: 'Kick-off Presentation.pdf',
      url: 'https://storage.example.com/docs/techcorp-kickoff.pdf',
      type: 'application/pdf',
    },
    {
      projectId: project1._id,
      uploadedBy: dan._id,
      name: 'TechCorp IT Infrastructure Overview.docx',
      url: 'https://storage.example.com/docs/techcorp-it-overview.docx',
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    },
    {
      projectId: project1._id,
      uploadedBy: bob._id,
      name: 'Data Governance Framework v1.pdf',
      url: 'https://storage.example.com/docs/data-governance-v1.pdf',
      type: 'application/pdf',
    },
  ]);
  console.log('✓ Created documents');

  // ── Messages ──────────────────────────────────────────────────────────────
  await Message.create([
    {
      projectId: project1._id,
      senderId: alice._id,
      body: 'Hi Dan, we have uploaded the kick-off presentation. Please review before our call on Thursday.',
      sentAt: new Date('2024-10-02T09:15:00Z'),
      read: true,
    },
    {
      projectId: project1._id,
      senderId: dan._id,
      body: 'Thanks Alice, reviewed it. Could you add a slide on the data migration timeline?',
      sentAt: new Date('2024-10-02T11:30:00Z'),
      read: true,
    },
    {
      projectId: project1._id,
      senderId: alice._id,
      body: 'Good point — we will add that. Also a reminder that we need access to your ERP system by end of week for the current state assessment.',
      sentAt: new Date('2024-10-02T13:45:00Z'),
      read: true,
    },
    {
      projectId: project1._id,
      senderId: eve._id,
      body: 'I can arrange the ERP access. Who should I send the credentials to?',
      sentAt: new Date('2024-10-03T08:00:00Z'),
      read: false,
    },
  ]);
  console.log('✓ Created messages');

  // ── Invites ───────────────────────────────────────────────────────────────
  await Invite.create([
    {
      consultancyId: alphaConsultancy._id,
      clientId: techCorp._id,
      email: 'grace@techcorp.com',
      role: 'client',
      clerkInvitationId: 'clerk_inv_seed_001',
      status: 'pending',
      invitedAt: new Date('2025-01-10'),
      expiresAt: new Date('2025-02-10'),
    },
    {
      consultancyId: alphaConsultancy._id,
      email: 'henry@alphastrategy.com',
      role: 'consultancy',
      clerkInvitationId: 'clerk_inv_seed_002',
      status: 'pending',
      invitedAt: new Date('2025-01-12'),
      expiresAt: new Date('2025-02-12'),
    },
  ]);
  console.log('✓ Created invites');

  console.log('\n✅ Seed complete.\n');
  console.log('  Consultancies : 2  (Alpha Strategy Group, Beta Advisory)');
  console.log('  Users         : 6  (2 consultants, 1 Beta consultant, 2 TechCorp, 1 RetailCo, 1 admin)');
  console.log('  Clients       : 3  (TechCorp, RetailCo, FinServ)');
  console.log('  Services      : 4');
  console.log('  Offers        : 2  (1 accepted → linked to project, 1 sent)');
  console.log('  Projects      : 2  (1 active, 1 draft)');
  console.log('  Reports       : 2  (1 published, 1 draft)');
  console.log('  Recommendations: 4');
  console.log('  Invoices      : 3  (paid / sent / draft)');
  console.log('  Documents     : 3');
  console.log('  Messages      : 4');
  console.log('  Invites       : 2  (pending)');

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
