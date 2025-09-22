<?php

namespace App\Controller;

use App\Entity\Client;
use App\Entity\Utilisateur;
use App\Entity\Visiteur;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Annotation\Route;
use Symfony\Component\HttpFoundation\Request;



#[Route('/api/clients')]
class ClientController extends AbstractController
{
    #[Route('', name: 'get_clients', methods: ['GET'])]
    public function getClients(EntityManagerInterface $em): JsonResponse
    {
        $clients = $em->getRepository(Client::class)->findAll();

        $data = array_map(function(Client $c) {
            $utilisateur = $c->getUtilisateur();
            return [
                'id' => $c->getId(),
                'nom' => $utilisateur?->getNom(),
                'prenom' => $utilisateur?->getPrenom(),
                'email' => $utilisateur?->getEmail(),
                'cin' => $utilisateur?->getCin(),
                'telephone' => $utilisateur?->getTelephone(),
                'profession' => $c->getProfession(),
                'passeport' => $c->getPasseport(),
            ];
        }, $clients);

        return $this->json($data);
    }

    #[Route('', name: 'create_client', methods: ['POST'])]
    public function createClient(Request $request, EntityManagerInterface $em): JsonResponse
    {
        $data = json_decode($request->getContent(), true);

        // Vérification des données requises
        if (empty($data['nom']) || empty($data['prenom'])) {
            return $this->json(['error' => 'Champs nom et prénom requis'], 400);
        }

        // Créer Utilisateur
        $utilisateur = new Utilisateur();
        $utilisateur->setNom($data['nom']);
        $utilisateur->setPrenom($data['prenom']);
        $utilisateur->setEmail($data['email'] ?? null);
        $utilisateur->setCin($data['cin'] ?? null);
        $utilisateur->setTelephone($data['telephone'] ?? null);

        // Créer Client
        $client = new Client();
        $client->setUtilisateur($utilisateur);
        $client->setProfession($data['profession'] ?? null);

        // Liaison bidirectionnelle
        $utilisateur->setClient($client);

         $em->persist($utilisateur); // cascade va gérer client aussi
        $em->flush();

        return $this->json([
            'id' => $client->getId(),
            'nom' => $utilisateur->getNom(),
            'prenom' => $utilisateur->getPrenom(),
            'email' => $utilisateur->getEmail(),
            'cin' => $utilisateur->getCin(),
            'telephone' => $utilisateur->getTelephone(),
            'profession' => $client->getProfession()
        ], 201);
    }
    


    #[Route('/{id}', name: 'update_client', methods: ['PUT'])]
    public function updateClient(int $id, Request $request, EntityManagerInterface $em): JsonResponse
    {
        // Récupérer le client par son ID
        $client = $em->getRepository(Client::class)->find($id);

        // Si le client n'existe pas, retourner une erreur
        if (!$client) {
            return $this->json(['error' => 'Client non trouvé'], 404);
        }

        // Récupérer l'utilisateur associé au client
        $utilisateur = $client->getUtilisateur();

        // Récupérer les données envoyées dans la requête
        $data = json_decode($request->getContent(), true);

        // Mettre à jour les informations du client
        if (isset($data['profession'])) {
            $client->setProfession($data['profession']);
        }
        if (isset($data['passeport'])) {
            $client->setPasseport($data['passeport']);
        }

        // Mettre à jour les informations de l'utilisateur associé (nom, prénom, etc.)
        if (isset($data['nom'])) {
            $utilisateur->setNom($data['nom']);
        }
        if (isset($data['prenom'])) {
            $utilisateur->setPrenom($data['prenom']);
        }
        if (isset($data['cin'])) {
            $utilisateur->setCin($data['cin']);
        }
        if (isset($data['email'])) {
            $utilisateur->setEmail($data['email']);
        }
        if (isset($data['telephone'])) {
            $utilisateur->setTelephone($data['telephone']);
        }

        // Sauvegarder les modifications de l'utilisateur et du client
        $em->persist($client);
        $em->persist($utilisateur);
        $em->flush();

        // Retourner une réponse avec les données mises à jour
        return $this->json([
            'client' => [
                'id' => $client->getId(),
                'profession' => $client->getProfession(),
                'passeport' => $client->getPasseport(),
            ],
            'utilisateur' => [
                'id' => $utilisateur->getId(),
                'nom' => $utilisateur->getNom(),
                'prenom' => $utilisateur->getPrenom(),
                'cin' => $utilisateur->getCin(),
                'email' => $utilisateur->getEmail(),
                'telephone' => $utilisateur->getTelephone(),
            ]
        ], 200);


    }

#[Route('/{id}/deletee', name: 'delete_client', methods: ['DELETE'])]
    public function deleteClient(int $id, EntityManagerInterface $em): JsonResponse
    {
        // suppression client
            // Récupérer le client à supprimer
        $client = $em->getRepository(Client::class)->find($id);

        if (!$client) {
            return $this->json(['message' => "Client non trouvé"], 404);
        }

        // Vérifier les relations pour les gérer avant la suppression
        // Suppression de l'utilisateur lié
        $utilisateur = $client->getUtilisateur();
        if ($utilisateur) {
            // Suppression en cascade du client depuis l'entité Utilisateur
            $em->remove($utilisateur);
        }

        // Si le client a des opérations (OperationBien), il peut être nécessaire de les traiter aussi
        foreach ($client->getOperationBiens() as $operationBien) {
            // Supprimer les biens associés
            $em->remove($operationBien);
        }

        // Supprimer le client
        $em->remove($client);

        // Enregistrer les changements dans la base de données
        $em->flush();

        return $this->json(['message' => "Suppression client $id réussie"]);
    }

   

}
