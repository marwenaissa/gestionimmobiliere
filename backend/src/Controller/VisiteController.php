<?php
namespace App\Controller;

use App\Entity\BienImmobilier;
use App\Entity\Visite;
use App\Entity\Visiteur;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Annotation\Route;
use Symfony\Component\Mercure\HubInterface;
use Symfony\Component\Mercure\Update;

#[Route('/api')]
class VisiteController extends AbstractController
{
    #[Route('/biens/{id}/visites', name:'add_visite', methods:['POST'])]
    public function addVisiteBien(int $id, Request $request, EntityManagerInterface $em): JsonResponse
    {
        $bien = $em->getRepository(BienImmobilier::class)->find($id);
        if (!$bien) return $this->json(['error'=>'Bien non trouvé'],404);

        $data = json_decode($request->getContent(), true);

        $visite = new Visite();
        $visite->setBien($bien);

        // Relation avec Visiteur si fourni
        if (!empty($data['visiteurId'])) {
            $visiteur = $em->getRepository(Visiteur::class)->find($data['visiteurId']);
            if ($visiteur) {
                $visite->setRelation($visiteur);
            }
        }

        if (!empty($data['dateProgrammee'])) {
            $visite->setDateProgrammee(new \DateTime($data['dateProgrammee']));
        }

        $visite->setStatut($data['statut'] ?? 'programmee');
        $visite->setCommentaire($data['commentaire'] ?? null);

        $em->persist($visite);
        $em->flush();

        return $this->json([
            'id' => $visite->getId(),
            'bienId' => $bien->getId(),
            'visiteurId' => $visite->getRelation()?->getId(),
            'dateProgrammee' => $visite->getDateProgrammee()?->format('Y-m-d\TH:i'),
            'statut' => $visite->getStatut(),
            'commentaire' => $visite->getCommentaire()
        ], 201);
    }


    #[Route('/visites/add', name: 'add_visite', methods: ['POST'])]
    public function addVisite(Request $request, EntityManagerInterface $em): JsonResponse
    {
        // Récupérer le payload JSON
        $data = json_decode($request->getContent(), true);

        // Récupérer l'ID du bien depuis le payload
        $id = $data['bienId'] ?? null;
        if (!$id) {
            return $this->json(['error' => 'Bien non trouvé'], 404);
        }

        $bien = $em->getRepository(BienImmobilier::class)->find($id);
        if (!$bien) {
            return $this->json(['error' => 'Bien non trouvé'], 404);
        }

        // Créer la visite
        $visite = new Visite();
        $visite->setBien($bien);

        // Récupérer les informations du visiteur
        if (!empty($data['visiteurId'])) {
            $visiteur = $em->getRepository(Visiteur::class)->find($data['visiteurId']);
            if ($visiteur) {
                $visite->setRelation($visiteur);
            }
        }

        // Date programmée
        if (!empty($data['dateProgrammee'])) {
            $visite->setDateProgrammee(new \DateTime($data['dateProgrammee']));
        }

        // Statut et commentaire
        $visite->setStatut($data['statut'] ?? 'programmee');
        $visite->setCommentaire($data['commentaire'] ?? null);

        // Persist et flush
        $em->persist($visite);
        $em->flush();

        // Réponse JSON complète
        return $this->json([
            'id' => $visite->getId(),
            'bienId' => $bien->getId(),
            'visiteurId' => $visite->getRelation()?->getId(),
            'dateProgrammee' => $visite->getDateProgrammee()?->format('Y-m-d\TH:i'),
            'statut' => $visite->getStatut(),
            'commentaire' => $visite->getCommentaire()
        ], 201);
    }


 

    #[Route('/bien/{id}', name:'get_visites', methods:['GET'])]
    public function getVisites(int $id, EntityManagerInterface $em): JsonResponse
    {
        $bien = $em->getRepository(BienImmobilier::class)->find($id);
        if (!$bien) {
            return $this->json(['error'=>'Bien non trouvé'],404);
        }

        $visites = $bien->getVisites()->map(function($v) {
            $utilisateur = $v->getRelation()?->getUtilisateur(); // 👈 lien vers Utilisateur
            return [
                'id' => $v->getId(),
                'visiteurId' => $v->getRelation()?->getId(),
                'visiteur' => $utilisateur ? [
                    'prenom' => $utilisateur->getPrenom(),
                    'nom' => $utilisateur->getNom()
                ] : null,
                'dateProgrammee' => $v->getDateProgrammee()?->format('Y-m-d\TH:i'),
                'statut' => $v->getStatut(),
                'commentaire' => $v->getCommentaire(),
            ];
        });

        return $this->json($visites);
    }
    
    #[Route('/visites/all', name: 'get_visites', methods: ['GET'])]
    public function getallVisites(EntityManagerInterface $em, Request $request): JsonResponse
    {
        $page = max(1, (int) $request->query->get('page', 1));
        $pageSize = max(1, (int) $request->query->get('pageSize', 10));

        $repository = $em->getRepository(Visite::class);

        $offset = ($page - 1) * $pageSize;

        $qb = $repository->createQueryBuilder('v')
            ->setFirstResult($offset)
            ->setMaxResults($pageSize)
            ->orderBy('v.dateProgrammee', 'DESC');

        $visites = $qb->getQuery()->getResult();

        $data = array_map(function($visite) {
            $visiteur = $visite->getRelation(); // ✅ Utilise le bon getter
            return [
                'id' => $visite->getId(),
                'statut' => $visite->getStatut(),
                'dateProgrammee' => $visite->getDateProgrammee()?->format('Y-m-d H:i:s'),
                'commentaire' => $visite->getCommentaire(),
                'visiteur' => $visiteur ? [
                    'id' => $visiteur->getId(),
                    'prenom' => $visiteur->getUtilisateur()?->getPrenom(),
                    'nom' => $visiteur->getUtilisateur()?->getNom()
                ] : null
            ];
        }, $visites);


        $total = $repository->createQueryBuilder('v')
            ->select('COUNT(v.id)')
            ->getQuery()
            ->getSingleScalarResult();

        return $this->json([
            'data' => $data,
            'page' => $page,
            'pageSize' => $pageSize,
            'total' => (int) $total,
            'totalPages' => ceil($total / $pageSize)
        ]);

    }






    #[Route('/visites/{visiteId}', name:'update_visite', methods:['PUT'])]
    public function updateVisite(int $visiteId, Request $request, EntityManagerInterface $em): JsonResponse
    {
        $visite = $em->getRepository(Visite::class)->find($visiteId);
        if (!$visite) return $this->json(['error'=>'Visite non trouvée'],404);

        $data = json_decode($request->getContent(), true);

        if (isset($data['statut'])) {
            $visite->setStatut($data['statut']);
        }

        $em->flush();

        return $this->json([
            'id' => $visite->getId(),
            'statut' => $visite->getStatut()
        ]);
    }

        
    




}
