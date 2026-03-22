#!/bin/bash

# Deploy Firebase Security Rules
echo "Deploying Firebase Security Rules..."

# Deploy Firestore rules
echo "Deploying Firestore rules..."
firebase deploy --only firestore:rules

# Deploy Storage rules
echo "Deploying Storage rules..."
firebase deploy --only storage

# Deploy indexes
echo "Deploying Firestore indexes..."
firebase deploy --only firestore:indexes

echo "Firebase rules deployment completed!"
